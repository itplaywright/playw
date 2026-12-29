import { Sandbox } from "@vercel/sandbox"

export const MAX_CODE_BYTES = 64 * 1024

// Commands and paths are constant. Only the file contents come from the student.
const programs = {
    script: {
        filename: "solution.cjs",
        command: "timeout --kill-after=1s 4s node --max-old-space-size=128 solution.cjs",
        timeout: 15_000,
    },
    playwright: {
        filename: "active.spec.ts",
        command: "timeout --kill-after=1s 25s ./node_modules/.bin/playwright test active.spec.ts --workers=1 --timeout=15000 --reporter=line",
        timeout: 40_000,
    },
}

export async function runIsolatedTypescript(source: string, mode: keyof typeof programs) {
    const snapshotId = process.env.TYPESCRIPT_DEMO_RUNNER_SNAPSHOT_ID?.trim()
    if (!snapshotId) return { outcome: "unavailable" as const }
    const program = programs[mode]
    let sandbox: Sandbox | undefined
    try {
        sandbox = await Sandbox.create({
            source: { type: "snapshot", snapshotId },
            timeout: program.timeout,
            persistent: false,
            networkPolicy: "deny-all",
        })
        const files = [{ path: program.filename, content: Buffer.from(source) }]
        if (mode === "playwright") {
            // The offline demo snapshot includes playwright/test, without the scoped alias.
            files.push({
                path: "node_modules/@playwright/test/index.js",
                content: Buffer.from('module.exports = require("playwright/test")'),
            })
        }
        await sandbox.writeFiles(files)
        const command = await sandbox.runCommand("bash", [
            "-o", "pipefail", "-c", program.command + " 2>&1 | head -c 16384",
        ])
        return {
            outcome: command.exitCode === 0 ? "passed" as const : "failed" as const,
            output: (await command.stdout()).trimEnd(),
        }
    } catch {
        console.error("Isolated TypeScript runner unavailable", mode)
        return { outcome: "unavailable" as const }
    } finally {
        if (sandbox) await sandbox.stop().catch(() => console.error("TypeScript sandbox cleanup failed"))
    }
}
