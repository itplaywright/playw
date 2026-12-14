import { Sandbox } from "@vercel/sandbox"
import dotenv from "dotenv"

dotenv.config({ path: ".env.local", quiet: true })

async function createPythonRunner() {
    const sandbox = await Sandbox.create({
        runtime: "python3.13",
        timeout: 300_000,
        networkPolicy: "allow-all",
    })
    let snapshotted = false
    try {
        const steps = [
            ["sudo", "dnf", "install", "-y", "alsa-lib", "atk", "at-spi2-atk", "cups-libs",
                "libX11", "libXcomposite", "libXdamage", "libXext", "libXfixes", "libXrandr",
                "libxcb", "libxkbcommon", "mesa-libgbm", "nss", "pango"],
            ["python", "-m", "pip", "install", "playwright==1.58.0"],
            ["python", "-m", "playwright", "install", "chromium"],
        ]
        for (const [cmd, ...args] of steps) {
            const result = await sandbox.runCommand(cmd, args)
            if (result.exitCode !== 0) {
                throw new Error([cmd, await result.stdout(), await result.stderr()].join("\n"))
            }
        }

        await sandbox.updateNetworkPolicy("deny-all")
        const smokeTest = await sandbox.runCommand("python", ["-c", [
            "from playwright.sync_api import sync_playwright",
            "with sync_playwright() as p:",
            "    browser = p.chromium.launch()",
            "    page = browser.new_page()",
            "    page.set_content('<h1>Python Playwright</h1>')",
            "    assert page.get_by_role('heading').inner_text() == 'Python Playwright'",
            "    browser.close()",
        ].join("\n")])
        if (smokeTest.exitCode !== 0) throw new Error(await smokeTest.stderr())

        if (process.argv.includes("--check-only")) {
            console.log("Python and Chromium started successfully with network access disabled.")
            return
        }

        const snapshot = await sandbox.snapshot({ expiration: 0 })
        snapshotted = true
        console.log("PYTHON_RUNNER_SNAPSHOT_ID=" + snapshot.snapshotId)
    } finally {
        if (!snapshotted) await sandbox.stop()
    }
}

createPythonRunner().catch(error => {
    console.error(error)
    process.exitCode = 1
})
