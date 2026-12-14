import { Sandbox } from "@vercel/sandbox"

async function main() {
    const sandbox = await Sandbox.create({ runtime: "node24", timeout: 300_000, networkPolicy: "allow-all" })
    let saved = false
    try {
        const steps = [
            ["sudo", "dnf", "install", "-y", "alsa-lib", "atk", "at-spi2-atk", "cups-libs", "libX11",
                "libXcomposite", "libXdamage", "libXext", "libXfixes", "libXrandr", "libxcb", "libxkbcommon", "mesa-libgbm", "nss", "pango"],
            ["npm", "install", "--no-audit", "--no-fund", "playwright@1.58.0", "typescript@5.9.3", "@types/node@24"],
            ["npx", "playwright", "install", "chromium"],
        ]
        for (const [command, ...args] of steps) {
            const result = await sandbox.runCommand(command, args)
            if (result.exitCode !== 0) throw new Error(command + "\n" + await result.stderr())
        }
        await sandbox.updateNetworkPolicy("deny-all")
        const smoke = await sandbox.runCommand("node", ["--input-type=module", "-e",
            'import {chromium} from "playwright"; const browser = await chromium.launch(); await browser.close();'])
        if (smoke.exitCode !== 0) throw new Error(await smoke.stderr())
        const snapshot = await sandbox.snapshot({ expiration: 0 })
        saved = true
        console.log("TYPESCRIPT_DEMO_RUNNER_SNAPSHOT_ID=" + snapshot.snapshotId)
    } finally {
        if (!saved) await sandbox.stop()
    }
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
