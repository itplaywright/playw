export const setupPlatforms = ["windows", "macos", "linux"] as const
export type SetupPlatform = typeof setupPlatforms[number]

export function detectSetupPlatform(platform: string, userAgent: string, maxTouchPoints = 0): SetupPlatform | null {
    if (/android|iphone|ipad|ipod|cros/i.test(userAgent) || (maxTouchPoints > 1 && /macintosh/i.test(userAgent))) return null

    for (const value of [platform, userAgent]) {
        if (/windows|^win32|^win64/i.test(value)) return "windows"
        if (/mac|darwin/i.test(value)) return "macos"
        if (/linux/i.test(value)) return "linux"
    }

    return null
}

export const platformInstructions = {
    windows: {
        name: "Windows",
        shell: "PowerShell",
        python: "py",
        virtualPython: ".\\.venv\\Scripts\\python.exe",
        pythonUrl: "https://www.python.org/downloads/windows/",
        vscodeUrl: "https://code.visualstudio.com/docs/setup/windows",
        gitUrl: "https://git-scm.com/install/windows",
        dotnetUrl: "https://learn.microsoft.com/dotnet/core/install/windows",
    },
    macos: {
        name: "macOS",
        shell: "Terminal",
        python: "python3",
        virtualPython: "./.venv/bin/python",
        pythonUrl: "https://www.python.org/downloads/macos/",
        vscodeUrl: "https://code.visualstudio.com/docs/setup/mac",
        gitUrl: "https://git-scm.com/install/mac",
        dotnetUrl: "https://learn.microsoft.com/dotnet/core/install/macos",
    },
    linux: {
        name: "Linux",
        shell: "Terminal",
        python: "python3",
        virtualPython: "./.venv/bin/python",
        pythonUrl: "https://docs.python.org/3/using/unix.html",
        vscodeUrl: "https://code.visualstudio.com/docs/setup/linux",
        gitUrl: "https://git-scm.com/install/linux",
        dotnetUrl: "https://learn.microsoft.com/dotnet/core/install/linux",
    },
}

export function getPlaywrightCommands(language: string | null, platform: SetupPlatform) {
    const { python, virtualPython } = platformInstructions[platform]
    const install = platform === "linux" ? "install --with-deps" : "install"

    if (language === "python") {
        return [
            python + " -m venv .venv",
            virtualPython + " -m pip install pytest-playwright",
            virtualPython + " -m playwright " + install,
        ]
    }

    if (language === "csharp") {
        const scriptPath = platform === "windows"
            ? ".\\playwright-output\\playwright.ps1"
            : "./playwright-output/playwright.ps1"
        return [
            "dotnet new nunit -n PlaywrightTests -f net10.0",
            "cd PlaywrightTests",
            "dotnet add package Microsoft.Playwright.NUnit",
            "dotnet build -o playwright-output",
            "pwsh -File " + scriptPath + " " + install,
        ]
    }

    return platform === "linux"
        ? ["npm init playwright@latest", "npx playwright install --with-deps"]
        : ["npm init playwright@latest"]
}
