export type Localized = readonly [uk: string, ru: string, en: string]
export type Lesson = { title: Localized, description: Localized, starters: Localized, checks: string, reference: string }
export type Module = { order: number, title: Localized, lessons: Lesson[] }

const headings = [
    ["Ситуація з QA", "Теорія", "Робочий приклад", "Завдання", "Критерії приймання", "Типова помилка", "Що перевіряє раннер"],
    ["Ситуация из QA", "Теория", "Рабочий пример", "Задание", "Критерии приёмки", "Типичная ошибка", "Что проверяет раннер"],
    ["QA scenario", "Theory", "Working example", "Exercise", "Acceptance criteria", "Common pitfall", "What the runner checks"],
]

export function localized(value: string): Localized {
    const [uk, ru, en, extra] = value.split(/(?<!\s)\|(?!\s)/)
    if (!uk || !ru || !en || extra !== undefined) throw new Error("Invalid translation: " + value)
    return [uk, ru, en]
}

export function cs(value: string): string {
    return JSON.stringify(value)
}

export function lesson(options: {
    title: Localized
    context: Localized
    instruction: Localized
    hint: Localized
    signature: string
    example: string
    verify: string
    reference: string
    theory: Localized
    pitfall: Localized
    steps: Localized[]
    acceptance: Localized
    browser?: boolean
}): Lesson {
    const { title, context, instruction, hint, signature, example, verify, reference, browser, theory, pitfall, steps, acceptance } = options
    const header = (browser ? "using Microsoft.Playwright;\n\n" : "") + "public static class Solution\n{\n    " + signature + "\n    {\n"
    const footer = "\n    }\n}\n"
    const starter = (locale: number) => header + steps.map((step, index) =>
        "        // TODO " + (index + 1) + ": " + step[locale]
    ).join("\n") + "\n        throw new NotImplementedException();" + footer
    return {
        title,
        starters: [starter(0), starter(1), starter(2)],
        description: context.map((text, index) => {
            const [setup, concept, demo, exercise, criteria, mistake, runner] = headings[index]
            return [
                "## " + setup, text,
                "## " + concept, theory[index], hint[index],
                "## " + demo, "\x60\x60\x60csharp\n" + example + "\n\x60\x60\x60",
                "## " + exercise, instruction[index],
                steps.map((step, stepIndex) => (stepIndex + 1) + ". " + step[index]).join("\n"),
                "## " + criteria, acceptance[index],
                "## " + mistake, pitfall[index],
                "## " + runner, browser
                    ? ["Раннер передає IPage з готовою локальною сторінкою і підставляє різні дані.", "Раннер передаёт IPage с готовой локальной страницей и подставляет разные данные.", "The runner provides an IPage with a prepared local fixture and repeats the exercise with different data."][index]
                    : ["Раннер викликає ваш метод з різними аргументами та порівнює повернені значення.", "Раннер вызывает ваш метод с разными аргументами и сравнивает возвращаемые значения.", "The runner calls your method with multiple inputs and checks the returned values."][index],
            ].join("\n\n")
        }) as unknown as Localized,
        checks: [
            "using Microsoft.Playwright;",
            "using static Microsoft.Playwright.Assertions;",
            "",
            "static void Check<T>(T actual, T expected)",
            "{",
            "    if (!EqualityComparer<T>.Default.Equals(actual, expected))",
            '        throw new Exception($"Expected {expected}, got {actual}");',
            "}",
            "ExpectTimeout();",
            "static void ExpectTimeout() => SetDefaultExpectTimeout(2500);",
            browser ? [
                "using var playwright = await Playwright.CreateAsync();",
                "await using var browser = await playwright.Chromium.LaunchAsync();",
                "await using var context = await browser.NewContextAsync();",
                "var page = await context.NewPageAsync();",
                "page.SetDefaultTimeout(2500);",
            ].join("\n") : "",
            verify,
            'Console.WriteLine("OK");',
        ].join("\n"),
        reference: header + "        " + reference.replaceAll("\n", "\n        ") + footer,
    }
}
