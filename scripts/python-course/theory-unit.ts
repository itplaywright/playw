import type { Localized } from "./lesson"

export type Theory = {
    exercises: string[]
    context: Localized
    explanation: Localized
    pitfall: Localized
    example: string
}

function localized(value: string): Localized {
    const [en, ru, uk, ...extra] = value.split("|")
    if (!en || !ru || !uk || extra.length) throw new Error("Incomplete theory translation: " + value)
    return [uk, ru, en]
}

export function theory(exercises: string, context: string, explanation: string, pitfall: string, example: string): Theory {
    return {
        exercises: exercises.split(" "),
        context: localized(context),
        explanation: localized(explanation),
        pitfall: localized(pitfall),
        example: example.trim(),
    }
}

export function browserExample(body: string): string {
    return [
        "from playwright.sync_api import expect, sync_playwright",
        "",
        "with sync_playwright() as playwright:",
        "    browser = playwright.chromium.launch()",
        "    page = browser.new_page()",
        ...body.trim().split("\n").map(line => line ? "    " + line : ""),
        "    browser.close()",
    ].join("\n")
}
