export type Localized = [uk: string, ru: string, en: string]
export type Lesson = { title: Localized, description: Localized, starter: string, checks: string, reference?: string }

function localized(value: string): Localized {
    const [en, ru, uk, ...extra] = value.split("|")
    if (!en || !ru || !uk || extra.length) throw new Error("Incomplete Python lesson translation: " + value)
    return [uk, ru, en]
}

function indent(code: string) {
    return code.split("\n").map(line => line ? "    " + line : "").join("\n")
}

export function exercise(title: string, guidance: string, signature: string, solution: string, checks: string): Lesson {
    const heading = ["## Матеріал і завдання", "## Материал и задание", "## Lesson and exercise"]
    const declaration = "def " + signature + ":\n"
    const description = localized(guidance).map((line, index) =>
        heading[index] + "\n\n" + line + "\n\n\x60\x60\x60python\n" + declaration + "    pass\n\x60\x60\x60"
    ) as Localized
    return {
        title: localized(title),
        description,
        starter: declaration + "    # TODO\n    pass\n",
        reference: declaration + indent(solution) + "\n",
        checks: "from solution import " + signature.split("(")[0] + "\n" + checks + "\n",
    }
}

export function browser(title: string, guidance: string, signature: string, solution: string, setup: string, checks: string): Lesson {
    const lesson = exercise(title, guidance, signature, solution, [
        "from playwright.sync_api import expect, sync_playwright",
        "with sync_playwright() as playwright:",
        "    browser = playwright.chromium.launch()",
        "    page = browser.new_page()",
        "    page.set_default_timeout(1500)",
        indent(setup),
        indent(checks),
    ].filter(Boolean).join("\n"))

    const notes = [
        "Під час запуску перевірка відкриє локальну тестову сторінку й передасть аргументи у вашу функцію.",
        "При запуске проверка откроет локальную тестовую страницу и передаст аргументы в вашу функцию.",
        "The checker opens a local test page and passes the necessary arguments to your function.",
    ]
    lesson.description = lesson.description.map((description, index) => description + "\n\n" + notes[index]) as Localized
    return lesson
}
