import type { TaskHelperData } from "./projectTaskSnippets"
import { premierExistingGoals, premierPaidBriefs } from "./premierPaidBriefs"

export const PREMIER_BOARD_ID = 4

export function isPremierPlaceholder(task: { boardId: number; id: number; title: string }) {
    return task.boardId === PREMIER_BOARD_ID && task.id === 102 && task.title === "ыыы"
}

type Language = "typescript" | "python" | "csharp"
type Copy = [string, string, string]

const demoIds = {
    typescript: [88, 84],
    python: [104, 106],
    csharp: [119, 121],
} satisfies Record<Language, number[]>

const stackNames = { typescript: "TypeScript", python: "Python", csharp: "C#" }

const briefHeadings = ["Задача від продакт-менеджера", "Задача от продакт-менеджера", "Product manager brief"]
const behaviorHeadings = ["Очікувана поведінка", "Ожидаемое поведение", "Expected behavior"]
const releaseCopy = [
    "Якщо результат суперечить очікуваній поведінці, зафіксуйте дефект і поясніть його вплив на користувача.",
    "Если результат противоречит ожидаемому поведению, заведите дефект и объясните его влияние на пользователя.",
    "If the result differs from expected behavior, file a defect and explain its impact on the visitor.",
]

export function getPremierExistingBrief(boardId: number, taskId: number, locale: "uk" | "ru" | "en") {
    const goal = boardId === PREMIER_BOARD_ID && premierExistingGoals[taskId]
    if (!goal) return
    const index = locale === "en" ? 2 : locale === "ru" ? 1 : 0
    return [briefHeadings[index] + "\n" + goal[index], releaseCopy[index]].join("\n\n")
}

const event = {
    title: ["Картка відкриває потрібну подію", "Карточка открывает нужное событие", "An event card opens the correct event"] as Copy,
    story: [
        "Задача від продакт-менеджера\nПеред випуском змін у каталозі підтвердити, що відвідувач, який вибрав забіг у Upcoming Events, потрапляє на сторінку саме цього забігу й може ознайомитися з умовами участі. Якщо каталог відкриває іншу подію, відвідувач ризикує зареєструватися на інший забіг.\n\nОчікувана поведінка\nНазва на сторінці відповідає назві вибраної картки. Після повернення до каталогу відвідувач може відкрити іншу подію і побачити її власні дані.\n\nРішення про випуск\nЯкщо хоча б одна картка відкриває іншу подію або показує чужу назву, заведіть дефект і позначте сценарій як такий, що блокує випуск. Перевірка завершується на сторінці події.",
        "Задача от продакт-менеджера\nПеред выпуском изменений в каталоге подтвердить, что посетитель, выбравший забег в Upcoming Events, попадает на страницу именно этого забега и может ознакомиться с условиями участия. Если каталог открывает другое событие, посетитель рискует зарегистрироваться на другой забег.\n\nОжидаемое поведение\nНазвание на странице соответствует названию выбранной карточки. После возврата в каталог посетитель может открыть другое событие и увидеть его собственные данные.\n\nРешение о выпуске\nЕсли хотя бы одна карточка открывает другое событие или показывает чужое название, заведите дефект и пометьте сценарий как блокирующий выпуск. Проверка заканчивается на странице события.",
        "Product manager brief\nBefore releasing catalog changes, confirm that visitors who select a race in Upcoming Events land on that race's page and can review its participation details. Opening a different event could lead to an incorrect registration.\n\nExpected behavior\nThe destination shows the selected card's event name. After returning to the catalog, the visitor can open another event and see that event's own details.\n\nRelease decision\nA card that opens another event or shows the wrong name blocks release. File a defect and stop testing at the event details page.",
    ] as Copy,
    criteria: [
        [
            "У гостьовому сеансі знайдіть дві видимі картки в Upcoming Events із різними шляхами /event/. Запишіть назву й шлях кожної до переходу. Якщо доступно менше двох, тест має повідомити, якої передумови бракує.",
            "Відкрийте першу картку. Перевірте домен www.premieronline.com, точний шлях і видимий H1. Назва має збігатися повністю після нормалізації пробілів. Переконайтеся, що кнопка Event Information видима.",
            "Поверніться назад через історію браузера. Переконайтеся, що Upcoming Events знову видно, і відкрийте другу картку за збереженим шляхом. Повторіть перевірки. Тест має впасти, якщо обидві картки ведуть на ту саму сторінку або якщо URL правильний, а назва чужа.",
            "Беріть назви та шляхи з поточного каталогу. Використовуйте очікування Playwright і завершіть тест на сторінці події, до початку реєстрації.",
        ],
        [
            "В гостевом сеансе найдите две видимые карточки в Upcoming Events с разными путями /event/. Сохраните название и путь каждой до перехода. Если карточек меньше двух, тест должен сообщить, какого предусловия не хватает.",
            "Откройте первую карточку. Проверьте домен www.premieronline.com, точный путь и видимый H1. Название должно совпасть целиком после нормализации пробелов. Убедитесь, что кнопка Event Information видна.",
            "Вернитесь назад через историю браузера. Убедитесь, что Upcoming Events снова виден, и откройте вторую карточку по сохранённому пути. Повторите проверки. Тест должен упасть, если обе карточки открывают одну страницу или если URL правильный, а название чужое.",
            "Берите названия и пути из текущего каталога. Используйте ожидания Playwright и завершите тест на странице события до начала регистрации.",
        ],
        [
            "In a guest session, find two visible Upcoming Events cards with distinct /event/ paths. Capture both names and paths before navigating. If fewer than two are available, report the missing test precondition.",
            "Open the first card. Assert the www.premieronline.com host, exact path, and visible H1. Match the full card name after normalizing whitespace. Assert that the Event Information button is visible.",
            "Go back via browser history. Verify Upcoming Events is visible again and locate the second card by its captured path. Repeat the assertions. The test must catch both cards opening the same page and a correct URL displaying the wrong title.",
            "Read names and paths from the current catalog. Use Playwright's retrying assertions and stop on the event page before registration.",
        ],
    ],
    steps: [
        "Capture two visible card names and distinct paths from Upcoming Events.",
        "Open the first card and verify its host, path, title, and event information.",
        "Go back, locate the second card by its captured path, and repeat the checks.",
    ],
    name: "event_card_opens_matching_details",
    csharpName: "EventCardOpensMatchingDetails",
}

const privacy = {
    title: ["Політика конфіденційності доступна з футера", "Политика конфиденциальности доступна из футера", "The footer opens the privacy policy"] as Copy,
    story: [
        "Задача від продакт-менеджера\nПеред випуском змін у футері підтвердити, що відвідувач може прочитати політику конфіденційності перед створенням акаунта. Цей шлях потрібен і на телефоні, і на комп’ютері.\n\nОчікувана поведінка\nПосилання Privacy Policy з головної відкриває сам документ для гостя.\n\nРішення про випуск\nЯкщо хоча б на одному розмірі екрана посилання недоступне, веде до іншого документа або відкриває порожню сторінку, зафіксуйте дефект як блокувальний для сценарію.",
        "Задача от продакт-менеджера\nПеред выпуском изменений в подвале подтвердить, что посетитель может прочитать политику конфиденциальности до создания аккаунта. Этот путь нужен на телефоне и на компьютере.\n\nОжидаемое поведение\nСсылка Privacy Policy с главной открывает сам документ для гостя.\n\nРешение о выпуске\nЕсли хотя бы на одном размере экрана ссылка недоступна, ведёт к другому документу или открывает пустую страницу, зафиксируйте дефект как блокирующий сценарий.",
        "Product manager brief\nBefore releasing footer changes, confirm that visitors can read the privacy policy before creating an account, on both mobile and desktop.\n\nExpected behavior\nThe homepage's Privacy Policy link opens the policy document for a signed-out visitor.\n\nRelease decision\nTreat an unreachable link, a wrong destination, or a blank policy document at either viewport as a blocker for this journey.",
    ] as Copy,
    criteria: [
        ["Перевірте футер у двох гостьових контекстах Chromium шириною 390 і 1280 px. На кожній ширині перейдіть за видимим посиланням Privacy Policy з головної.", "Перевірте фактичну сторінку призначення, навіть якщо посилання відкрило нову вкладку. Домен має бути www.premieronline.com, шлях — /legal/privacy.", "Перевірте видимі заголовки Privacy Policy та What does this policy cover? Обидва прогони мають перевіряти вміст документа, щоб виявити порожню сторінку за правильною адресою."],
        ["Проверьте футер в двух гостевых контекстах Chromium шириной 390 и 1280 px. На каждой ширине перейдите по видимой ссылке Privacy Policy с главной.", "Проверьте фактическую страницу назначения, даже если ссылка открыла новую вкладку. Домен должен быть www.premieronline.com, путь — /legal/privacy.", "Проверьте видимые заголовки Privacy Policy и What does this policy cover? Оба прогона должны проверять содержимое документа, чтобы обнаружить пустую страницу по правильному адресу."],
        ["Run the guest journey in Chromium at widths of 390 and 1280 px. At each width, follow the visible Privacy Policy link from the homepage footer.", "Check the actual destination, including when the link opens a new tab. Assert the www.premieronline.com host and /legal/privacy path.", "Assert the visible Privacy Policy and What does this policy cover? headings at both widths. The test should catch an empty document served at the correct URL."],
    ],
    steps: [
        "Run the scenario with both viewport widths in clean browser contexts.",
        "Follow the footer link and resolve the destination page or tab.",
        "Verify the destination host, path, and document headings.",
    ],
    name: "footer_opens_privacy_policy",
    csharpName: "FooterOpensPrivacyPolicy",
}

export function premierDemoTasks<T extends { id: number }>(tasks: T[], language: string) {
    const ids = demoIds[language === "python" || language === "csharp" ? language : "typescript"]
    return ids.flatMap(id => tasks.filter(task => task.id === id))
}

export function isPremierDemoTask(boardId: number, taskId: number) {
    return boardId === PREMIER_BOARD_ID && Object.values(demoIds).some(ids => ids.includes(taskId))
}

export function getPremierTask(boardId: number, taskId: number) {
    if (boardId !== PREMIER_BOARD_ID) return
    const paid = premierPaidBriefs[taskId]
    const language = paid ? "typescript" : (Object.keys(demoIds) as Language[]).find(stack => demoIds[stack].includes(taskId))
    if (!language) return
    const spec = paid ? {
        title: paid[0],
        story: paid[1].map((goal, i) => [
            briefHeadings[i] + "\n" + goal,
            behaviorHeadings[i] + "\n" + paid[2][i],
            releaseCopy[i],
        ].join("\n\n")),
        criteria: paid[2].map(check => [check]),
        steps: [paid[2][2]],
        name: "verify_premier_journey",
        csharpName: "VerifyPremierJourney",
    } : demoIds[language][0] === taskId ? event : privacy
    const [title, titleRu, titleEn] = spec.title.map(title => "[" + stackNames[language] + "] " + title)
    const [description, descriptionRu, descriptionEn] = spec.story.map((story, i) => story + "\n\n" + [
        "Що здати\nФайл UI-тесту та README з командою запуску і результатом кожної перевірки: картка або ширина екрана, очікуване й фактичне. Якщо є розбіжність, додайте кроки відтворення та скриншот або Playwright Trace.",
        "Что сдать\nФайл UI-теста и README с командой запуска и результатом каждой проверки: карточка или ширина экрана, ожидаемое и фактическое. Если есть расхождение, приложите шаги воспроизведения и скриншот или Playwright Trace.",
        "Deliverable\nSubmit the UI test file and a README with the run command and each result: card or viewport, expected behavior, and actual behavior. For any mismatch, include reproduction steps and a screenshot or Playwright trace.",
    ][i])
    const starterCode = {
        typescript: [
            'import { test, expect } from "@playwright/test";',
            "",
            'test("' + spec.name + '", async ({ page }) => {',
            '    await page.goto("https://www.premieronline.com/");',
            ...spec.steps.map(step => "    // TODO: " + step),
            '    throw new Error("Implement the acceptance criteria");',
            "});",
        ].join("\n"),
        python: [
            "from playwright.sync_api import Page, expect",
            "",
            "def test_" + spec.name + "(page: Page):",
            '    page.goto("https://www.premieronline.com/")',
            ...spec.steps.map(step => "    # TODO: " + step),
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
            ...spec.steps.map(step => "        // TODO: " + step),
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

export function withPremierTaskCopy<T extends { id: number; boardId: number }>(task: T): T {
    const spec = getPremierTask(task.boardId, task.id)
    if (!spec) return task
    const { helper: _helper, ...copy } = spec
    return { ...task, ...copy }
}
