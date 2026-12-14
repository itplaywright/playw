import type { TaskHelperData } from "./projectTaskSnippets"

export const PREMIER_BOARD_ID = 4

type Language = "typescript" | "python" | "csharp"
type Copy = [string, string, string]

const demoIds = {
    typescript: [88, 84],
    python: [104, 106],
    csharp: [119, 121],
} satisfies Record<Language, number[]>

const stackNames = { typescript: "TypeScript", python: "Python", csharp: "C#" }

const event = {
    title: ["Картка відкриває потрібну подію", "Карточка открывает нужное событие", "An event card opens the correct event"] as Copy,
    story: [
        "Учасник вибирає забіг у каталозі. Якщо картка відкриє іншу подію, він може зареєструватися не на той забіг.",
        "Участник выбирает забег в каталоге. Если карточка откроет другое событие, он может зарегистрироваться не на тот забег.",
        "A participant chooses a race from the catalog. A card that opens the wrong event could send them to the wrong registration.",
    ] as Copy,
    criteria: [
        ["На головній у блоці Upcoming Events виберіть видиму картку з посиланням /event/. Збережіть її назву та шлях перед кліком.", "Після кліку шлях збігається з посиланням картки, а видимий заголовок H1 містить ту саму назву з нормалізацією пробілів.", "На сторінці видно Event Information. Тест завершується до початку реєстрації."],
        ["На главной в Upcoming Events выберите видимую карточку со ссылкой /event/. Сохраните её название и путь до клика.", "После клика путь совпадает со ссылкой карточки, а видимый заголовок H1 содержит то же название с нормализацией пробелов.", "На странице виден Event Information. Тест завершается до начала регистрации."],
        ["On the homepage, choose a visible Upcoming Events card linking to /event/. Capture its name and path before clicking.", "After clicking, the path matches the card link and the visible H1 matches the captured name after whitespace normalization.", "Event Information is visible. Stop before entering registration."],
    ],
    name: "event_card_opens_matching_details",
    csharpName: "EventCardOpensMatchingDetails",
}

const privacy = {
    title: ["Політика конфіденційності доступна з футера", "Политика конфиденциальности доступна из футера", "The footer opens the privacy policy"] as Copy,
    story: [
        "Перед реєстрацією відвідувач хоче дізнатися, як обробляються його дані. Для цього документ має відкриватися без входу.",
        "Перед регистрацией посетитель хочет понять, как обрабатываются его данные. Документ должен открываться без входа.",
        "Before registering, a visitor wants to know how their data is used. The policy must be reachable without signing in.",
    ] as Copy,
    criteria: [
        ["На головній знайдіть у футері видиме посилання Privacy Policy і перейдіть за ним як гість.", "Відкрита сторінка на www.premieronline.com має шлях /legal/privacy та видимий заголовок Privacy Policy.", "На сторінці видно текст документа, зокрема розділ What does this policy cover?"],
        ["На главной найдите в футере видимую ссылку Privacy Policy и перейдите по ней как гость.", "Открытая страница на www.premieronline.com имеет путь /legal/privacy и видимый заголовок Privacy Policy.", "На странице виден текст документа, включая раздел What does this policy cover?"],
        ["On the homepage, find the visible Privacy Policy link in the footer and follow it as a guest.", "The opened page is on www.premieronline.com at /legal/privacy and shows the Privacy Policy heading.", "The policy body is visible, including the What does this policy cover? section."],
    ],
    name: "footer_opens_privacy_policy",
    csharpName: "FooterOpensPrivacyPolicy",
}

export function premierDemoTasks<T extends { id: number }>(tasks: T[], language: string) {
    const ids = demoIds[language === "python" || language === "csharp" ? language : "typescript"]
    return ids.flatMap(id => tasks.filter(task => task.id === id))
}

export function getPremierTask(boardId: number, taskId: number) {
    if (boardId !== PREMIER_BOARD_ID) return
    for (const language of Object.keys(demoIds) as Language[]) {
        const index = demoIds[language].indexOf(taskId)
        if (index === -1) continue
        const spec = index === 0 ? event : privacy
        const [title, titleRu, titleEn] = spec.title.map(title => "[" + stackNames[language] + "] " + title)
        const [description, descriptionRu, descriptionEn] = spec.story.map((story, i) => story + "\n\n" + [
            "Що здати: один UI-тест Playwright, команду запуску й короткий результат перевірки в README.",
            "Что сдать: один UI-тест Playwright, команду запуска и краткий результат проверки в README.",
            "Deliverable: one Playwright UI test, its run command, and a short result in the README.",
        ][i])
        const starterCode = {
            typescript: [
                'import { test, expect } from "@playwright/test";',
                "",
                'test("' + spec.name + '", async ({ page }) => {',
                '    await page.goto("https://www.premieronline.com/");',
                "    // TODO: Follow the guest scenario and add the acceptance assertions.",
                '    throw new Error("Implement the acceptance criteria");',
                "});",
            ].join("\n"),
            python: [
                "from playwright.sync_api import Page, expect",
                "",
                "def test_" + spec.name + "(page: Page):",
                '    page.goto("https://www.premieronline.com/")',
                "    # TODO: Follow the guest scenario and add the acceptance assertions.",
                '    raise NotImplementedError("Implement the acceptance criteria")',
            ].join("\n"),
            csharp: [
                "using System.Threading.Tasks;",
                "using Microsoft.Playwright.NUnit;",
                "using NUnit.Framework;",
                "",
                "public class PremierTests : PageTest",
                "{",
                "    [Test]",
                "    public async Task " + spec.csharpName + "()",
                "    {",
                '        await Page.GotoAsync("https://www.premieronline.com/");',
                "        // TODO: Follow the guest scenario and add the acceptance assertions.",
                '        Assert.Fail("Implement the acceptance criteria");',
                "    }",
                "}",
            ].join("\n"),
        }[language]
        const helper: TaskHelperData = {
            language,
            category: "Premier Online · UI",
            starterCode,
            acceptanceCriteria: spec.criteria[0],
            acceptanceCriteriaRu: spec.criteria[1],
            acceptanceCriteriaEn: spec.criteria[2],
            tips: [],
        }
        return { title, titleRu, titleEn, description, descriptionRu, descriptionEn, helper }
    }
}

export function withPremierTaskCopy<T extends { id: number; boardId: number }>(task: T): T {
    const spec = getPremierTask(task.boardId, task.id)
    if (!spec) return task
    const { helper: _helper, ...copy } = spec
    return { ...task, ...copy }
}
