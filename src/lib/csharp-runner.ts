import { Sandbox } from "@vercel/sandbox"
import { csharpCliEnvironment } from "./csharp-project"

export interface CSharpRunResult {
    outcome: "passed" | "failed" | "unavailable"
    output?: string
}

export async function runCSharpTask(
    code: string,
    checks: string | null,
    snapshotId = process.env.CSHARP_RUNNER_SNAPSHOT_ID?.trim(),
): Promise<CSharpRunResult> {
    if (!snapshotId || !checks?.trim()) return { outcome: "unavailable" }
    if (!code.trim() || Buffer.byteLength(code) > 64 * 1024) return { outcome: "failed" }

    let sandbox: Sandbox | undefined
    try {
        sandbox = await Sandbox.create({
            source: { type: "snapshot", snapshotId },
            timeout: 50_000,
            persistent: false,
            networkPolicy: "deny-all",
        })
        await sandbox.writeFiles([
            { path: "Program.cs", content: Buffer.from(checks) },
            { path: "Solution.cs", content: Buffer.from(code) },
        ])
        const command = await sandbox.runCommand("bash", [
            "-o", "pipefail", "-c",
            "timeout --kill-after=1s 34s env " + csharpCliEnvironment.join(" ") +
                " /tmp/dotnet/dotnet run --no-restore --project Course.csproj 2>&1 | head -c 16384",
        ])
        return {
            outcome: command.exitCode === 0 ? "passed" : "failed",
            output: (await command.stdout()).trim(),
        }
    } catch (error) {
        console.error("C# runner failed", error)
        return { outcome: "unavailable" }
    } finally {
        if (sandbox) await sandbox.stop().catch(error => console.error("C# sandbox cleanup failed", error))
    }
}
