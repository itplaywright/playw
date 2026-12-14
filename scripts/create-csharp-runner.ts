import { Sandbox } from "@vercel/sandbox"
import dotenv from "dotenv"
import { csharpProject, csharpCliEnvironment } from "../src/lib/csharp-project"

dotenv.config({ path: ".env.local", quiet: true })

async function main() {
    const sandbox = await Sandbox.create({ runtime: "node24", timeout: 300_000, networkPolicy: "allow-all" })
    let saved = false
    try {
        const run = async (command: string, args: string[]) => {
            const result = await sandbox.runCommand(command, args)
            if (result.exitCode !== 0) throw new Error([command, await result.stdout(), await result.stderr()].join("\n"))
        }
        await run("sudo", ["dnf", "install", "-y", "libicu", "alsa-lib", "atk", "at-spi2-atk", "cups-libs", "libX11", "libXcomposite", "libXdamage", "libXext", "libXfixes", "libXrandr", "libxcb", "libxkbcommon", "mesa-libgbm", "nss", "pango"])
        await run("curl", ["-fsSL", "https://dot.net/v1/dotnet-install.sh", "-o", "install-dotnet.sh"])
        await run("bash", ["install-dotnet.sh", "--channel", "10.0", "--install-dir", "/tmp/dotnet"])
        await sandbox.writeFiles([
            { path: "Course.csproj", content: Buffer.from(csharpProject) },
            { path: "Program.cs", content: Buffer.from('using Microsoft.Playwright;\nusing var playwright = await Playwright.CreateAsync();\nif (args.Length > 0) return Microsoft.Playwright.Program.Main(args);\nawait using var browser = await playwright.Chromium.LaunchAsync();\nvar page = await browser.NewPageAsync();\nawait page.SetContentAsync("<h1>.NET 10</h1>");\nreturn await page.GetByRole(AriaRole.Heading).InnerTextAsync() == ".NET 10" ? 0 : 1;\n') },
        ])
        await run("env", [...csharpCliEnvironment, "/tmp/dotnet/dotnet", "build", "Course.csproj", "-v", "quiet"])
        await run("env", [...csharpCliEnvironment, "/tmp/dotnet/dotnet", "bin/Debug/net10.0/Course.dll", "install", "chromium"])
        await sandbox.updateNetworkPolicy("deny-all")
        await run("env", [...csharpCliEnvironment, "/tmp/dotnet/dotnet", "bin/Debug/net10.0/Course.dll"])
        const snapshot = await sandbox.snapshot({ expiration: 0 })
        saved = true
        console.log("CSHARP_RUNNER_SNAPSHOT_ID=" + snapshot.snapshotId)
    } finally {
        if (!saved) await sandbox.stop()
    }
}

main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
})
