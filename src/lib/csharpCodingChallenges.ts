import type { CodingChallenge } from "./codingChallengesBank"

type Text = [en: string, ru: string, uk: string]

function challenge(level: CodingChallenge["level"], title: Text, goal: Text, steps: Text[], hint: Text, signature: string, solution: string[]): CodingChallenge {
    const header = "using Microsoft.Playwright;\n\npublic static class Solution\n{\n    public static async " + signature + "\n    {\n"
    const footer = "\n    }\n}\n"
    const render = (lines: string[]) => header + lines.map(line => "        " + line).join("\n") + footer
    return {
        id: "csharp-" + level, level, category: "C# · .NET 10 · Playwright", timeLimitMinutes: 15,
        titleEn: title[0], titleRu: title[1], titleUk: title[2],
        goalEn: goal[0], goalRu: goal[1], goalUk: goal[2],
        instructionsEn: steps.map(step => step[0]), instructionsRu: steps.map(step => step[1]), instructionsUk: steps.map(step => step[2]),
        hintsEn: [hint[0]], hintsRu: [hint[1]], hintsUk: [hint[2]],
        starterCode: render([...steps.map((step, index) => "// TODO " + (index + 1) + ": " + step[0]), "throw new NotImplementedException();"]),
        solutionCode: render(solution),
    }
}

export const CSHARP_CODING_CHALLENGES = [
    challenge("junior",
        ["Verify the asynchronous confirmation", "Проверка отложенного подтверждения", "Перевірка відкладеного підтвердження"],
        ["Click Save and verify the delayed confirmation.", "Нажмите Save и проверьте отложенное подтверждение.", "Натисніть Save й перевірте відкладене підтвердження."],
        [
            ["Find the Save button by its exact accessible name.", "Найдите кнопку Save по точному доступному имени.", "Знайдіть кнопку Save за точним доступним ім’ям."],
            ["Click it and assert the exact expected text in the Status role.", "Нажмите её и проверьте точный текст expected в элементе с ролью Status.", "Натисніть її та перевірте точний текст expected в елементі з роллю Status."],
        ],
        ["Use Assertions.Expect with ToHaveTextAsync.", "Используйте Assertions.Expect с ToHaveTextAsync.", "Використайте Assertions.Expect з ToHaveTextAsync."],
        "Task SaveAndVerify(IPage page, string expected)",
        [
            'await page.GetByRole(AriaRole.Button, new() { Name = "Save", Exact = true }).ClickAsync();',
            "await Assertions.Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync(expected);",
        ]),
    challenge("middle",
        ["Reserve a place on the correct event card", "Бронирование места в нужной карточке", "Бронювання місця в потрібній картці"],
        ["Select the exact event card when several cards have a Reserve button.", "Выберите нужную карточку, когда кнопка Reserve есть у нескольких событий.", "Виберіть потрібну картку, коли кнопку Reserve мають кілька подій."],
        [
            ["Scope the search to the article named eventName.", "Ограничьте поиск элементом Article с именем eventName.", "Обмежте пошук елементом Article з ім’ям eventName."],
            ["Click Reserve inside that card and assert that Status displays eventName.", "Нажмите Reserve внутри карточки и проверьте eventName в Status.", "Натисніть Reserve у картці й перевірте eventName у Status."],
        ],
        ["Compose role locators and use Exact on the card name.", "Соедините локаторы по ролям и укажите Exact для названия карточки.", "Поєднайте локатори за ролями й зазначте Exact для назви картки."],
        "Task Reserve(IPage page, string eventName)",
        [
            "var card = page.GetByRole(AriaRole.Article, new() { Name = eventName, Exact = true });",
            'await card.GetByRole(AriaRole.Button, new() { Name = "Reserve", Exact = true }).ClickAsync();',
            "await Assertions.Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync(eventName);",
        ]),
    challenge("senior",
        ["Verify cookie isolation", "Проверка изоляции cookie", "Перевірка ізоляції cookie"],
        ["Set a test cookie in one browser context and compare the two sessions.", "Установите тестовую cookie в одном контексте браузера и сравните две сессии.", "Встановіть тестову cookie в одному контексті браузера й порівняйте дві сесії."],
        [
            ["Create two contexts and set session in the first only, scoped to url.", "Создайте два контекста и установите session только в первом для адреса url.", "Створіть два контексти й встановіть session лише в першому для адреси url."],
            ["Return the session value from each context. Use null when absent and close both contexts.", "Верните значение session из каждого контекста. Используйте null при отсутствии и закройте оба контекста.", "Поверніть session з кожного контексту. Використайте null за відсутності й закрийте обидва контексти."],
        ],
        ["Use await using for both IBrowserContext instances.", "Используйте await using для обоих IBrowserContext.", "Використайте await using для обох IBrowserContext."],
        "Task<(string? First, string? Second)> CompareSessions(IBrowser browser, string url, string value)",
        [
            "await using var first = await browser.NewContextAsync();",
            "await using var second = await browser.NewContextAsync();",
            'await first.AddCookiesAsync(new[] { new Cookie { Name = "session", Value = value, Url = url } });',
            'var firstValue = (await first.CookiesAsync(new[] { url })).SingleOrDefault(cookie => cookie.Name == "session")?.Value;',
            'var secondValue = (await second.CookiesAsync(new[] { url })).SingleOrDefault(cookie => cookie.Name == "session")?.Value;',
            "return (firstValue, secondValue);",
        ]),
]
