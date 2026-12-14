import { Sandbox } from "@vercel/sandbox"

export async function runTypescriptDemo(code: string, checks: string | null) {
    const snapshotId = process.env.TYPESCRIPT_DEMO_RUNNER_SNAPSHOT_ID?.trim()
    if (!snapshotId || !checks?.trim()) return { outcome: "unavailable" as const }
    if (!code.trim() || Buffer.byteLength(code) > 64 * 1024) return { outcome: "failed" as const }

    let sandbox: Sandbox | undefined
    try {
        sandbox = await Sandbox.create({ source: { type: "snapshot", snapshotId }, timeout: 35_000, persistent: false, networkPolicy: "deny-all" })
        await sandbox.writeFiles([
            { path: "solution.mts", content: Buffer.from(code) },
            { path: "checks.mts", content: Buffer.from(checks) },
        ])
        const command = await sandbox.runCommand("bash", [
            "-o", "pipefail", "-c",
            'timeout --kill-after=1s 22s bash -c "./node_modules/.bin/tsc --strict --skipLibCheck --target ES2022 --module nodenext checks.mts solution.mts && node checks.mjs" 2>&1 | head -c 16384',
        ])
        return {
            outcome: command.exitCode === 0 ? "passed" as const : "failed" as const,
            output: (await command.stdout()).trim(),
        }
    } catch (error) {
        console.error("TypeScript demo runner failed:", error)
        return { outcome: "unavailable" as const }
    } finally {
        if (sandbox) await sandbox.stop().catch(error => console.error("TypeScript demo sandbox cleanup failed:", error))
    }
}
