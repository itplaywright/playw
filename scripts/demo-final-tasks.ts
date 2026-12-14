import { DEMO_FINAL_NUMBER } from "../src/lib/demo-final"

const fixture = `<main>
  <h1>Contact support</h1>
  <form novalidate>
    <label>Email <input name="email" type="email" required></label>
    <button>Send request</button>
    <p role="status"></p>
    <p role="alert" hidden></p>
  </form>
</main>
<script>
const form = document.querySelector('form');
form.addEventListener('submit', event => {
    event.preventDefault();
    const status = form.querySelector('[role=status]');
    const alert = form.querySelector('[role=alert]');
    const email = form.elements.email;
    const valid = email.validity.valid;
    status.textContent = valid ? 'Request sent' : '';
    alert.hidden = valid;
    alert.textContent = valid ? '' : 'Enter a valid email';
});
</script>`

const supportingText = [
    [
        "Фінал демо. Звернення в підтримку",
        "Користувач надсилає звернення й має одразу одержати підтвердження або пояснення помилки. Сторінка вже завантажена у переданій page. Стенд локальний, листи не надсилаються.",
        "Знайдіть поле Email за підписом, а кнопку Send request — за роллю та іменем. Передавайте аргумент email у поле. Перевіряйте результат через асерт Playwright з автоматичним повтором.",
        "Заповніть Email і натисніть Send request.",
        "Перевірте, що Status показує Request sent, а Alert прихований.",
        "Перевірте, що Alert показує Enter a valid email, а Status порожній.",
        "Раннер запускає обидва методи на чистій сторінці і повторює перевірку з іншими адресами. Код має працювати з переданим email. Для практики спробуйте qa@example.test і bad-email.",
    ],
    [
        "Финал демо. Обращение в поддержку",
        "Пользователь отправляет обращение и должен сразу получить подтверждение или объяснение ошибки. Страница уже загружена в переданной page. Стенд локальный, письма не отправляются.",
        "Найдите Email по подписи, а кнопку Send request — по роли и имени. Заполняйте поле переданным email. Проверяйте результат через ассерты Playwright с автоматическим повтором.",
        "Заполните Email и нажмите Send request.",
        "Проверьте, что Status показывает Request sent, а Alert скрыт.",
        "Проверьте, что Alert показывает Enter a valid email, а Status пуст.",
        "Раннер запускает оба метода на чистой странице и повторяет проверку с другими адресами. Код должен работать с переданным email. Для практики попробуйте qa@example.test и bad-email.",
    ],
    [
        "Demo finale. Contact support",
        "A customer sends a request and should receive confirmation or a validation message. The given page already contains the local form and no email is sent.",
        "Find Email by its label and Send request by role and name. Fill the supplied email and use Playwright's retrying assertions to verify the result.",
        "Fill Email and click Send request.",
        "Assert that Status shows Request sent and Alert is hidden.",
        "Assert that Alert shows Enter a valid email and Status is empty.",
        "The runner gives each method a clean page and repeats the checks with different emails. Use the supplied email. Try qa@example.test and bad-email as examples.",
    ],
] as const

const languages = ["typescript", "python", "csharp"] as const
type Language = typeof languages[number]
const names = {
    typescript: ["submitValid", "submitInvalid"],
    python: ["submit_valid", "submit_invalid"],
    csharp: ["SubmitValid", "SubmitInvalid"],
} satisfies Record<Language, string[]>

function starter(language: Language, locale: number) {
    const [, , , action, positive, negative] = supportingText[locale]
    const [valid, invalid] = names[language]
    if (language === "python") return `from playwright.sync_api import Page, expect

def ${valid}(page: Page, email: str):
    # TODO 1: ${action}
    # TODO 2: ${positive}
    raise NotImplementedError()

def ${invalid}(page: Page, email: str):
    # TODO 1: ${action}
    # TODO 2: ${negative}
    raise NotImplementedError()
`
    if (language === "typescript") return `import type { Page } from "playwright";

export async function ${valid}(page: Page, email: string) {
    // TODO 1: ${action}
    // TODO 2: ${positive}
    throw new Error("TODO");
}

export async function ${invalid}(page: Page, email: string) {
    // TODO 1: ${action}
    // TODO 2: ${negative}
    throw new Error("TODO");
}
`
    return `using Microsoft.Playwright;

public static class Solution
{
    public static async Task ${valid}(IPage page, string email)
    {
        // TODO 1: ${action}
        // TODO 2: ${positive}
        throw new NotImplementedException();
    }

    public static async Task ${invalid}(IPage page, string email)
    {
        // TODO 1: ${action}
        // TODO 2: ${negative}
        throw new NotImplementedException();
    }
}
`
}

const checks: Record<Language, string> = {
    typescript: `import assert from "node:assert/strict";
import { chromium } from "playwright";
import { submitValid, submitInvalid } from "./solution.mjs";

const browser = await chromium.launch();
try {
    for (const [email, valid] of [["qa@example.test", true], ["learner@demo.test", true], ["bad-email", false], ["", false]] as const) {
        const page = await browser.newPage();
        try {
            await page.setContent(${JSON.stringify(fixture)});
            page.setDefaultTimeout(2500);
            await (valid ? submitValid : submitInvalid)(page, email);
            assert.equal(await page.getByLabel("Email").inputValue(), email);
            assert.equal(await page.getByRole("status").innerText(), valid ? "Request sent" : "");
            const alert = page.locator('[role=alert]');
            assert.equal(await alert.isVisible(), !valid);
            if (!valid) assert.equal(await alert.innerText(), "Enter a valid email");
        } finally {
            await page.close();
        }
    }
} finally {
    await browser.close();
}
console.log("OK");
`,
    python: `from playwright.sync_api import sync_playwright, expect
from solution import submit_valid, submit_invalid

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    for email, valid in [("qa@example.test", True), ("learner@demo.test", True), ("bad-email", False), ("", False)]:
        page = browser.new_page()
        page.set_default_timeout(2500)
        page.set_content(${JSON.stringify(fixture)})
        (submit_valid if valid else submit_invalid)(page, email)
        expect(page.get_by_label("Email")).to_have_value(email)
        expect(page.get_by_role("status")).to_have_text("Request sent" if valid else "")
        alert = page.locator('[role=alert]')
        if valid:
            expect(alert).to_be_hidden()
        else:
            expect(alert).to_be_visible()
            expect(alert).to_have_text("Enter a valid email")
        page.close()
    browser.close()
print("OK")
`,
    csharp: `using Microsoft.Playwright;
using static Microsoft.Playwright.Assertions;

SetDefaultExpectTimeout(2500);
using var playwright = await Playwright.CreateAsync();
await using var browser = await playwright.Chromium.LaunchAsync();
foreach (var (email, valid) in new[] { ("qa@example.test", true), ("learner@demo.test", true), ("bad-email", false), ("", false) })
{
    await using var context = await browser.NewContextAsync();
    var page = await context.NewPageAsync();
    page.SetDefaultTimeout(2500);
    await page.SetContentAsync(${JSON.stringify(fixture)});
    if (valid) await Solution.SubmitValid(page, email);
    else await Solution.SubmitInvalid(page, email);
    await Expect(page.GetByLabel("Email")).ToHaveValueAsync(email);
    await Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync(valid ? "Request sent" : "");
    var alert = page.Locator("[role=alert]");
    if (valid) await Expect(alert).ToBeHiddenAsync();
    else
    {
        await Expect(alert).ToBeVisibleAsync();
        await Expect(alert).ToHaveTextAsync("Enter a valid email");
    }
}
Console.WriteLine("OK");
`,
}

const sections = [
    ["Ситуація", "Як підійти до задачі", "Приклад", "Сценарії", "Що перевіряє раннер"],
    ["Ситуация", "Как подойти к задаче", "Пример", "Сценарии", "Что проверяет раннер"],
    ["Scenario", "How to approach it", "Example", "Test cases", "What the runner checks"],
]

const examples = {
    typescript: 'await page.getByLabel("Email").fill(email);',
    python: 'page.get_by_label("Email").fill(email)',
    csharp: 'await page.GetByLabel("Email").FillAsync(email);',
}

const typescriptNotes = [
    "Знайдіть Email за підписом, а Send request за роллю та іменем. Для перевірки видимості використовуйте locator.waitFor, а для порівняння тексту можна імпортувати assert з node:assert/strict.",
    "Найдите Email по подписи, а Send request по роли и имени. Для видимости используйте locator.waitFor, а для сравнения текста можно импортировать assert из node:assert/strict.",
    "Locate Email by label and Send request by role and name. Use locator.waitFor for visibility and import assert from node:assert/strict to compare text.",
]

const walkthrough = [
    {
        "start": "З чого почати",
        "recipe": "Працюйте у правому редакторі. Знайдіть метод **VALID_METHOD** і пишіть код між його рядками TODO. Після реалізації видаліть рядок, який навмисно кидає виняток. Повторіть це в методі **INVALID_METHOD**. Обидва методи потрібні для зеленого прогону.",
        "cases": "Контрольні приклади",
        "inputs": "| Метод | Що передасть раннер у email | Що має показати форма |\n| --- | --- | --- |\n| VALID_METHOD | qa@example.test або learner@demo.test | Status = Request sent. Alert прихований. |\n| INVALID_METHOD | bad-email або порожній рядок | Alert = Enter a valid email. Status порожній. |",
        "check": "Натисніть «Запустити код». Якщо є помилка, прочитайте перший рядок у результатах. Перевірте, чи реалізовані обидва методи, чи передаєте ви в поле саме email і чи точно збігається текст повідомлення."
    },
    {
        "start": "С чего начать",
        "recipe": "Работайте в редакторе справа. Найдите метод **VALID_METHOD** и впишите код на месте его TODO. Когда допишете метод, удалите строку, которая специально выбрасывает исключение. Повторите это в методе **INVALID_METHOD**. Для зелёного прогона нужны оба метода.",
        "cases": "Примеры входа и результата",
        "inputs": "| Метод | Что передаст раннер в email | Что должна показать форма |\n| --- | --- | --- |\n| VALID_METHOD | qa@example.test или learner@demo.test | Status = Request sent. Alert скрыт. |\n| INVALID_METHOD | bad-email или пустая строка | Alert = Enter a valid email. Status пуст. |",
        "check": "Нажмите «Запустить код». Если проверка падает, прочитайте первую ошибку. Проверьте, что дописаны оба метода, в поле передаётся именно email, а текст сообщения совпадает посимвольно."
    },
    {
        "start": "Start here",
        "recipe": "In the editor on the right, find **VALID_METHOD** and replace its TODOs with code. Remove the placeholder exception once the method is implemented. Repeat for **INVALID_METHOD**. Both methods must be implemented for a passing run.",
        "cases": "Inputs and expected outcomes",
        "inputs": "| Method | The runner supplies email | Expected form state |\n| --- | --- | --- |\n| VALID_METHOD | qa@example.test or learner@demo.test | Status is Request sent. Alert is hidden. |\n| INVALID_METHOD | bad-email or an empty string | Alert is Enter a valid email. Status is empty. |",
        "check": "Click Run code. If a check fails, read the first error. Confirm both methods are implemented, the input uses the supplied email argument, and the result text matches exactly."
    }
]

export const demoFinalTasks = languages.map(language => {
    const [valid, invalid] = names[language]
    const titles = supportingText.map(row => row[0])
    const instructions = supportingText.map(([, context, theory, action, positive, negative, grader], locale) => {
        const [scenario, approach, example, cases, checksTitle] = sections[locale]
        const guide = walkthrough[locale]
        const methodNames = (text: string) => text.replaceAll("INVALID_METHOD", invalid).replaceAll("VALID_METHOD", valid)
        return [
            "## " + guide.start, methodNames(guide.recipe),
            "## " + scenario, context, "## " + approach, language === "typescript" ? typescriptNotes[locale] : theory,
            "## " + example, "\x60\x60\x60" + language + "\n" + examples[language] + "\n\x60\x60\x60",
            "## " + cases, "1. `" + valid + "`. " + action + " " + positive +
                "\n2. `" + invalid + "`. " + action + " " + negative,
            "## " + guide.cases, methodNames(guide.inputs),
            "## " + checksTitle, grader, guide.check,
        ].join("\n\n")
    })
    return {
        language,
        task: {
            title: titles[0], titleRu: titles[1], titleEn: titles[2],
            description: instructions[0], descriptionRu: instructions[1], descriptionEn: instructions[2],
            initialCode: starter(language, 0), initialCodeRu: starter(language, 1), initialCodeEn: starter(language, 2),
            expectedResult: checks[language], order: 39, numbering: DEMO_FINAL_NUMBER, isActive: true, type: "code" as const,
        },
    }
})
