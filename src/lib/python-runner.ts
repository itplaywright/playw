import { Sandbox } from "@vercel/sandbox"

type PythonRunResult = {
    outcome: "passed" | "failed" | "unavailable"
    output?: string
}

export async function runPythonTask(code: string, checks: string | null): Promise<PythonRunResult> {
    const snapshotId = process.env.PYTHON_RUNNER_SNAPSHOT_ID?.trim()
    if (!snapshotId || !checks?.trim()) return { outcome: "unavailable" }
    if (!code.trim() || Buffer.byteLength(code) > 64 * 1024) return { outcome: "failed" }

    let sandbox: Sandbox | undefined
    try {
        sandbox = await Sandbox.create({
            source: { type: "snapshot", snapshotId },
            timeout: 30_000,
            persistent: false,
            networkPolicy: "deny-all",
        })
        await sandbox.writeFiles([
            { path: "solution.py", content: Buffer.from(code) },
            { path: "checks.py", content: Buffer.from(checks) },
        ])

        const command = await sandbox.runCommand("bash", [
            "-o",
            "pipefail",
            "-c",
            "timeout --kill-after=1s 15s python -u checks.py 2>&1 | head -c 16384",
        ])
        return {
            outcome: command.exitCode === 0 ? "passed" : "failed",
            output: (await command.stdout()).trim(),
        }
    } catch (error) {
        console.error("Python runner failed", error)
        return { outcome: "unavailable" }
    } finally {
        if (sandbox) await sandbox.stop().catch(error => console.error("Python sandbox cleanup failed", error))
    }
}
