export const premierPromptCopy = {
    uk: {
        title: "Промпт для AI",
        instructions: "Скопіюйте промпт у свій AI-чат і вставте тест у кінці.",
        copy: "Скопіювати",
        copied: "Промпт скопійовано",
        copyFailed: "Виділіть текст промпту та скопіюйте його вручну.",
        role: "Ти QA Automation Lead. Проведи рев’ю мого UI-тесту для Premier Online.",
        criteria: "Перевір тест за критеріями приймання.",
        output: "Назви до трьох проблем за пріоритетом. Для кожної вкажи рядок або фрагмент, який дефект тест може пропустити, і одну підказку для виправлення. Якщо бракує даних, попроси потрібний фрагмент. Не вигадуй результат запуску й не пиши готове рішення.",
        code: "[Вставте свій тест і, за наявності, результат запуску]",
    },
    ru: {
        title: "Промпт для AI",
        instructions: "Скопируйте промпт в свой AI-чат и вставьте тест в конце.",
        copy: "Скопировать",
        copied: "Промпт скопирован",
        copyFailed: "Выделите текст промпта и скопируйте его вручную.",
        role: "Ты QA Automation Lead. Проведи ревью моего UI-теста для Premier Online.",
        criteria: "Проверь тест по критериям приёмки.",
        output: "Назови до трёх проблем по приоритету. Для каждой укажи строку или фрагмент, какой дефект тест может пропустить и одну подсказку для исправления. Если данных мало, попроси нужный фрагмент. Не выдумывай результат запуска и не пиши готовое решение.",
        code: "[Вставьте свой тест и, если есть, результат запуска]",
    },
    en: {
        title: "AI Prompt",
        instructions: "Copy the prompt into your AI chat and paste your test at the end.",
        copy: "Copy prompt",
        copied: "Prompt copied",
        copyFailed: "Select the prompt text and copy it manually.",
        role: "Act as a QA Automation Lead and review my Premier Online UI test.",
        criteria: "Review the test against these acceptance criteria.",
        output: "List up to three issues in priority order. For each, identify the line or snippet, the defect the test could miss, and one hint to address it. Ask for missing context when needed. Do not invent test results or write the finished solution.",
        code: "[Paste your test and any available run output]",
    },
}

const stacks: Record<string, string> = {
    typescript: "TypeScript / Playwright Test",
    python: "Python / pytest-playwright",
    csharp: "C# / Playwright / NUnit",
}

export function buildPremierPrompt(locale: keyof typeof premierPromptCopy, title: string, language: string, criteria: readonly string[]) {
    const copy = premierPromptCopy[locale]
    return [
        copy.role,
        [title, stacks[language]].join("\n"),
        [copy.criteria, ...criteria.map((criterion, index) => `${index + 1}. ${criterion}`)].join("\n"),
        copy.output,
        copy.code,
    ].join("\n\n")
}
