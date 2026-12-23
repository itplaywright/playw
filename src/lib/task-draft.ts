export function getPythonStarterVariants(starters: readonly (string | null | undefined)[]) {
    return [...new Set(starters.flatMap(starter => {
        if (!starter) return []
        const parts = starter.split(/\r?\n\r?\n/, 2)
        const header = parts[0]
        if (!parts[1] || !/^# TODO 1\. /m.test(header) || !header.split(/\r?\n/).every(line => line.startsWith("#"))) {
            return [starter]
        }
        const withoutGuide = starter.slice(header.length).replace(/^\r?\n\r?\n/, "")
        return [starter, withoutGuide]
    }))]
}

export function resolveTaskDraft(
    stored: string | null,
    submissionCode: string | undefined,
    starter: string,
    starterVariants?: readonly string[],
) {
    if (stored && !starterVariants?.some(variant => variant.replace(/\r\n/g, "\n") === stored.replace(/\r\n/g, "\n"))) {
        return stored
    }
    return submissionCode || starter
}

// Preserve custom drafts when replacing these six practice variants with capstone milestones.
const retiredCSharpStarters: Record<string, { signature: string, instructions: string[] }> = {
    "8.5": {
        signature: "public static async Task Solve(IPage page, string eventName)",
        instructions: ["// TODO 1: Створіть вкладений клас EventCard, який отримує ILocator кореня в конструкторі й має ReserveAsync. У Solve знайдіть картку за eventName й викличте метод.","// TODO 1: Создайте вложенный класс EventCard с ILocator корня в конструкторе и методом ReserveAsync. В Solve найдите карточку eventName и вызовите метод.","// TODO 1: Create a nested EventCard with an ILocator constructor and ReserveAsync method. In Solve, locate eventName and delegate to the component."],
    },
    "8.10": {
        signature: "public static Task<BrowserNewContextOptions> Solve(IPage page, string eventName)",
        instructions: ["// TODO 1: Поверніть BrowserNewContextOptions з Locale = eventName та IgnoreHTTPSErrors = false.","// TODO 1: Верните BrowserNewContextOptions с Locale = eventName и IgnoreHTTPSErrors = false.","// TODO 1: Return BrowserNewContextOptions with Locale = eventName and IgnoreHTTPSErrors = false."],
    },
    "9.5": {
        signature: "public static async Task<byte[]> Solve(IPage page, string eventName)",
        instructions: ["// TODO 1: Поверніть байти PNG зі ScreenshotAsync. Не пишіть на диск.","// TODO 1: Верните байты PNG из ScreenshotAsync. Сохранять файл на диск не требуется.","// TODO 1: Return the PNG bytes from ScreenshotAsync in memory."],
    },
    "9.10": {
        signature: "public static async Task<string> Solve(IPage page, string eventName)",
        instructions: ["// TODO 1: Натисніть Log, дочекайтеся console event і поверніть повідомлення Text.","// TODO 1: Нажмите Log, дождитесь события консоли и верните Text сообщения.","// TODO 1: Click Log, wait for the console event, and return its Text."],
    },
    "10.5": {
        signature: "public static async Task Solve(IPage page, string eventName)",
        instructions: ["// TODO 1: Оберіть у Event значення за підписом eventName, встановіть Quantity=2 і натисніть Confirm. Дочекайтеся Status у форматі назва × 2.","// TODO 1: Выберите в Event пункт с подписью eventName, установите Quantity=2 и нажмите Confirm. Дождитесь Status в формате название × 2.","// TODO 1: Select eventName in Event, choose Quantity 2, and click Confirm. Wait for Status formatted as event name × 2."],
    },
    "10.10": {
        signature: "public static async Task Solve(IPage page, string eventName)",
        instructions: ["// TODO 1: Заповніть Name значенням eventName, позначте I agree, надішліть локальну форму через Register та дочекайтеся Status.","// TODO 1: Заполните Name значением eventName, отметьте I agree, отправьте локальную форму через Register и дождитесь Status.","// TODO 1: Fill Name with eventName, check I agree, submit the local form with Register, and wait for Status."],
    },
}

export function getCSharpStarterVariants(starters: readonly (string | null | undefined)[], numbering?: string | null) {
    const variants = new Set<string>()
    const retired = numbering ? retiredCSharpStarters[numbering] : undefined
    const oldPlaceholderInstructions = [
        "// TODO 2: Приберіть NotImplementedException після реалізації методу.",
        "// TODO 2: Удалите NotImplementedException после реализации метода.",
        "// TODO 2: Remove NotImplementedException after implementing the method.",
    ]
    const retiredVariants = retired?.instructions.map((instruction, index) =>
        "using Microsoft.Playwright;\n\npublic static class Solution\n{\n    " + retired.signature +
        "\n    {\n        " + instruction + "\n        " + oldPlaceholderInstructions[index] +
        "\n        throw new NotImplementedException();\n    }\n}\n",
    ) ?? []
    for (const starter of [...starters, ...retiredVariants]) {
        if (!starter) continue
        variants.add(starter)
        const signature = /^    public static [^\r\n]+/m.exec(starter)?.[0]
        if (signature) {
            variants.add("using Microsoft.Playwright;\n\npublic static class Solution\n{\n" + signature +
                "\n    {\n        // TODO\n        throw new NotImplementedException();\n    }\n}\n")
        }
    }
    return [...variants]
}
export function isUnchangedTaskStarter(code: string, starters: readonly (string | null | undefined)[], language: string) {
    // Keep quoted strings intact, including URLs and comment markers inside literals.
    const tokens = language === "python"
        ? /(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|#[^\r\n]*|\S/g
        : /(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|\S/g
    const normalize = (source: string) => (source.match(tokens) ?? [])
        .filter(token => language === "python" ? !token.startsWith("#") : !/^\/[/\*]/.test(token))
        .filter(token => language !== "typescript" || token !== ";")
        .join("\0")
    const submitted = normalize(code)
    return !submitted || starters.some(starter => Boolean(starter && normalize(starter) === submitted))
}
