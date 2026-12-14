import { cs, lesson, localized, type Lesson, type Localized } from "./lesson"
import { browserAcceptance } from "./browser-acceptance"
import { browserNotes } from "./browser-notes"

type Scenario = {
    title: string
    fixture: (value: string) => string
    context: string
    instructions: string
    hint: string
    example: string
    reference: string
    verify: string
    signature?: string
    failingFixture?: (value: string) => string
}

const values = ["City 5K", "Kids Run", "Night Trail", "Lake Swim", "Road Ride", "Coastal Walk"]
const levelTitle = [
    "Основи C# та .NET 10|Основы C# и .NET 10|C# and .NET 10 foundations",
    "Перші дії у Playwright|Первые действия в Playwright|First steps in Playwright",
    "Перевірки|Проверки|Assertions",
    "Контексти та вкладки|Контексты и вкладки|Contexts and tabs",
    "Точні локатори|Точные локаторы|Precise locators",
    "Таблиці та списки|Таблицы и списки|Tables and lists",
    "Очікування|Ожидания|Waiting",
    "Стан сесії|Состояние сессии|Session state",
    "Архітектура тестів|Архитектура тестов|Test architecture",
    "Діагностика|Диагностика|Diagnostics",
    "Підсумкові сценарії|Итоговые сценарии|End-to-end scenarios",
].map(localized)

function eventName(value: string, suffix: Localized): Localized {
    return suffix.map(title => title + " · " + value) as unknown as Localized
}

function build(scenario: Scenario, value: string, level = 1): Lesson {
    const html = scenario.fixture(value)
    const context = localized(scenario.context)
    const instructions = localized(scenario.instructions)
    const scope = localized("Використайте передані page та eventName. Сторінка вже відкрита.|Используйте переданные page и eventName. Страница уже открыта.|Use the supplied page and eventName. The fixture page is already loaded.")
    const title = localized(scenario.title)
    const outcomes = browserAcceptance[title[2]]
    if (!outcomes) throw new Error("Missing acceptance criteria for " + title[2])
    const inputs: Localized = [
        "Для `eventName = " + cs(value) + "` метод виконує описану дію чи перевірку. Та сама реалізація працює після заміни тестової назви. Сигнатура методу збережена.",
        "При `eventName = " + cs(value) + "` метод выполняет описанное действие или проверку. Та же реализация работает при замене тестового названия. Сигнатура метода сохранена.",
        "With `eventName = " + cs(value) + "`, the method performs the requested action or assertion. The same code works when the fixture name changes. Keep the method signature.",
    ]
    return lesson({
        ...browserNotes[level - 1],
        title: eventName(value, title),
        context,
        instruction: scope,
        steps: [instructions, localized("Приберіть NotImplementedException після реалізації методу.|Удалите NotImplementedException после реализации метода.|Remove NotImplementedException after implementing the method.")],
        acceptance: outcomes.map((outcome, i) => outcome + "\n\n" + inputs[i]) as unknown as Localized,
        hint: localized(scenario.hint),
        example: scenario.example + "\n\n// HTML input\n" + html.split("\n").map(line => "// " + line).join("\n"),
        signature: scenario.signature || "public static async Task Solve(IPage page, string eventName)",
        reference: scenario.reference,
        verify: [value, value + " II"].map(name => [
            "{",
            "await page.SetContentAsync(" + cs(scenario.fixture(name)) + ");",
            (scenario.signature?.includes("Task<") ? "var result = " : "") + "await Solution.Solve(page, " + cs(name) + ");",
            scenario.verify.replaceAll("{event}", cs(name)),
            "}",
        ].join("\n")).concat(scenario.failingFixture ? [
            "await page.SetContentAsync(" + cs(scenario.failingFixture(value)) + ");",
            "bool rejectedInvalidUi = false;",
            "try { await Solution.Solve(page, " + cs(value) + "); }",
            "catch (PlaywrightException) { rejectedInvalidUi = true; }",
            "Check(rejectedInvalidUi, true);",
        ].join("\n") : []).join("\n"),
        browser: true,
    })
}

const click: Scenario = {
    title: "Кнопка за доступним ім’ям|Кнопка по доступному имени|Button by accessible name",
    fixture: name => `<button onclick="document.querySelector('output').textContent=this.textContent">${name}</button><button>Other</button><output role="status"></output>`,
    context: "Відвідувач вибирає подію за назвою.|Посетитель выбирает событие по названию.|A visitor chooses an event by its name.",
    instructions: "Натисніть кнопку з точним ім’ям eventName. Перевірка прочитає вибір у Status.|Нажмите кнопку с точным именем eventName. Автопроверка прочитает выбор в Status.|Click the button whose accessible name exactly matches eventName. The checker reads the selected event from Status.",
    hint: "Використайте GetByRole з Name і Exact.|Используйте GetByRole с Name и Exact.|Use GetByRole with Name and Exact.",
    example: 'await page.GetByRole(AriaRole.Button, new() { Name = "Save", Exact = true }).ClickAsync();',
    reference: 'await page.GetByRole(AriaRole.Button, new() { Name = eventName, Exact = true }).ClickAsync();',
    verify: 'await Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync({event});',
}

const fill: Scenario = {
    title: "Заповнення поля за підписом|Заполнение поля по подписи|Fill a labeled field",
    fixture: () => '<label>Event name <input></label><label>Notes <input></label>',
    context: "Форма має два поля, кожне має власний підпис.|У формы два поля, каждое с собственной подписью.|The form has two separately labeled fields.",
    instructions: "Заповніть Event name значенням eventName. Не змінюйте Notes.|Заполните Event name значением eventName. Сохраните Notes пустым.|Fill Event name with eventName and leave Notes empty.",
    hint: "Використайте GetByLabel та FillAsync.|Используйте GetByLabel и FillAsync.|Use GetByLabel and FillAsync.",
    example: 'await page.GetByLabel("Email").FillAsync("qa@example.test");',
    reference: 'await page.GetByLabel("Event name").FillAsync(eventName);',
    verify: 'await Expect(page.GetByLabel("Event name")).ToHaveValueAsync({event});\nawait Expect(page.GetByLabel("Notes")).ToHaveValueAsync("");',
}

const select: Scenario = {
    title: "Вибір пункту за назвою|Выбор пункта по названию|Select an option by label",
    fixture: name => `<label>Event <select><option value="">Choose</option><option value="100">${name}</option><option value="101">Other</option></select></label>`,
    context: "Видима назва відрізняється від значення option.|Видимое название отличается от значения option.|The visible option label differs from the submitted value.",
    instructions: "Виберіть пункт із підписом eventName у списку Event.|Выберите пункт с подписью eventName в списке Event.|Choose the option labeled eventName in the Event dropdown.",
    hint: "Передайте SelectOptionValue з Label у SelectOptionAsync.|Передайте SelectOptionValue с Label в SelectOptionAsync.|Pass a SelectOptionValue with Label to SelectOptionAsync.",
    example: 'await page.GetByLabel("Country").SelectOptionAsync(new SelectOptionValue { Label = "Poland" });',
    reference: 'await page.GetByLabel("Event").SelectOptionAsync(new SelectOptionValue { Label = eventName });',
    verify: 'await Expect(page.GetByLabel("Event")).ToHaveValueAsync("100");',
}

const check: Scenario = {
    title: "Вибір прапорця|Выбор флажка|Check a labeled checkbox",
    fixture: name => `<label><input type="checkbox"> ${name}</label><label><input type="checkbox"> Other</label>`,
    context: "Користувач налаштовує сповіщення для однієї події.|Пользователь настраивает уведомления для одного события.|The user enables notifications for a single event.",
    instructions: "Увімкніть прапорець eventName, залишивши Other вимкненим.|Установите флажок eventName, оставив Other выключенным.|Check eventName and leave Other unchecked.",
    hint: "CheckAsync встановлює стан і не перемикає вже встановлений прапорець.|CheckAsync устанавливает состояние и не сбрасывает отмеченный флажок.|CheckAsync sets the desired state even if the box was already checked.",
    example: 'await page.GetByRole(AriaRole.Checkbox, new() { Name = "Subscribe" }).CheckAsync();',
    reference: 'await page.GetByRole(AriaRole.Checkbox, new() { Name = eventName, Exact = true }).CheckAsync();',
    verify: 'await Expect(page.GetByRole(AriaRole.Checkbox, new() { Name = {event}, Exact = true })).ToBeCheckedAsync();\nawait Expect(page.GetByRole(AriaRole.Checkbox, new() { Name = "Other" })).Not.ToBeCheckedAsync();',
}

const enter: Scenario = {
    title: "Підтвердження клавішею Enter|Подтверждение клавишей Enter|Submit with Enter",
    fixture: () => '<form onsubmit="event.preventDefault();document.querySelector(\'output\').textContent=this.elements.query.value"><label>Search <input name="query"></label></form><output role="status"></output>',
    context: "Пошук має працювати з клавіатури.|Поиск должен работать с клавиатуры.|Search must work from the keyboard.",
    instructions: "Введіть eventName у Search і натисніть Enter у полі.|Введите eventName в Search и нажмите Enter в поле.|Fill Search with eventName and press Enter on the field.",
    hint: "Викликайте PressAsync на локаторі поля.|Вызовите PressAsync на локаторе поля.|Call PressAsync on the field locator.",
    example: 'await page.GetByLabel("Code").PressAsync("Enter");',
    reference: 'var input = page.GetByLabel("Search");\nawait input.FillAsync(eventName);\nawait input.PressAsync("Enter");',
    verify: click.verify,
}

const clear: Scenario = {
    title: "Очищення чернетки|Очистка черновика|Clear a draft",
    fixture: name => `<label>Draft <input value="${name}"></label><label>Saved <input value="${name}"></label>`,
    context: "Потрібно очистити лише редаговану чернетку.|Нужно очистить только редактируемый черновик.|Only the editable draft should be cleared.",
    instructions: "Очистьте Draft і збережіть значення Saved.|Очистите Draft и сохраните значение в Saved.|Clear Draft without changing Saved.",
    hint: "Використайте ClearAsync на конкретному полі.|Используйте ClearAsync на конкретном поле.|Use ClearAsync on the intended field.",
    example: 'await page.GetByLabel("Filter").ClearAsync();',
    reference: 'await page.GetByLabel("Draft").ClearAsync();',
    verify: 'await Expect(page.GetByLabel("Draft")).ToHaveValueAsync("");\nawait Expect(page.GetByLabel("Saved")).ToHaveValueAsync({event});',
}

const exactTestId: Scenario = {
    title: "Стабільний test ID|Стабильный test ID|Stable test ID",
    fixture: name => `<button data-testid="select-event" onclick="document.querySelector('output').textContent=this.textContent">${name}</button><button data-testid="select-other">${name}</button><output role="status"></output>`,
    context: "У старому інтерфейсі кнопки мають однаковий підпис, але різні test ID.|В старом интерфейсе у кнопок одинаковая подпись и разные test ID.|A legacy UI uses identical names and distinct test IDs.",
    instructions: "Натисніть кнопку з test ID select-event. Перевірка прочитає результат у Status.|Нажмите кнопку с test ID select-event. Автопроверка прочитает результат из Status.|Click the control with test ID select-event. The checker reads the result from Status.",
    hint: "GetByTestId шукає data-testid без CSS-класів.|GetByTestId ищет data-testid без зависимости от CSS-классов.|GetByTestId targets data-testid without class selectors.",
    example: 'await page.GetByTestId("sign-in").ClickAsync();',
    reference: 'await page.GetByTestId("select-event").ClickAsync();',
    verify: click.verify,
}

export const firstBrowserLessons = [click, fill, select, check, enter, clear, exactTestId].flatMap(
    (scenario, index) => values.slice(0, index < 3 ? 6 : 5).map(value => build(scenario, value)),
)

export { build, levelTitle, values, click, fill, select, check, enter, clear, exactTestId }
export type { Scenario }
