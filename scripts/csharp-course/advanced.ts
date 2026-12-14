import { build, values, click, type Scenario } from "./browser"

const statusCheck = 'await Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync({event});'
const scenario = (title: string, context: string, instructions: string, hint: string, example: string, fixture: Scenario["fixture"], reference: string, verify: string): Scenario =>
    ({ title, context, instructions, hint, example, fixture, reference, verify })

const assertionText = scenario(
    "Точний текст статусу|Точный текст статуса|Exact status text",
    "Після операції в UI з’являється підсумок.|После операции интерфейс показывает результат.|The UI shows a result after an operation.",
    "Через Expect перевірте, що Status має точний текст eventName.|Через Expect проверьте точный текст eventName в Status.|Use Expect to assert that Status matches eventName exactly.",
    "У класі Solution викликайте Assertions.Expect.|В классе Solution вызывайте Assertions.Expect.|Call Assertions.Expect from the Solution class.",
    'await Assertions.Expect(page.GetByRole(AriaRole.Heading)).ToHaveTextAsync("Results");',
    name => `<output role="status">${name}</output>`,
    'await Assertions.Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync(eventName);',
    '',
)
assertionText.failingFixture = () => '<output role="status">Still pending</output>'

const assertionDisabled = scenario(
    "Заблокована дія|Недоступное действие|Disabled action",
    "Кнопка закритої події не повинна приймати дії.|Кнопка закрытого события должна быть недоступна.|A closed event must not accept actions.",
    "Перевірте через Expect, що кнопка eventName відключена.|Проверьте через Expect, что кнопка eventName отключена.|Use Expect to assert the eventName button is disabled.",
    "ToBeDisabledAsync перевіряє поведінку кнопки.|ToBeDisabledAsync проверяет состояние кнопки.|Use ToBeDisabledAsync.",
    'await Assertions.Expect(page.GetByRole(AriaRole.Button)).ToBeDisabledAsync();',
    name => `<button disabled>${name}</button><button>Other</button>`,
    'await Assertions.Expect(page.GetByRole(AriaRole.Button, new() { Name = eventName, Exact = true })).ToBeDisabledAsync();',
    '',
)
assertionDisabled.failingFixture = name => `<button>${name}</button>`

const assertionVisible = scenario(
    "Видимість повідомлення|Видимость сообщения|Message visibility",
    "У DOM може лишатися приховане повідомлення.|В DOM может остаться скрытое сообщение.|A hidden message can remain in the DOM.",
    "Перевірте видимість тексту eventName із точним збігом.|Проверьте видимость текста eventName с точным совпадением.|Assert the exact eventName text is visible.",
    "Використайте ToBeVisibleAsync замість підрахунку вузлів.|Используйте ToBeVisibleAsync вместо подсчёта узлов.|Use ToBeVisibleAsync instead of counting nodes.",
    'await Assertions.Expect(page.GetByText("Ready", new() { Exact = true })).ToBeVisibleAsync();',
    name => `<p>${name}</p><p hidden>${name} hidden</p>`,
    'await Assertions.Expect(page.GetByText(eventName, new() { Exact = true })).ToBeVisibleAsync();',
    '',
)
assertionVisible.failingFixture = name => `<p hidden>${name}</p>`

const popup = scenario(
    "Нова вкладка квитка|Новая вкладка билета|Ticket popup",
    "Квиток відкривається в окремій вкладці.|Билет открывается в отдельной вкладке.|A ticket opens in a separate page.",
    "Натисніть eventName, дочекайтеся popup і поверніть його IPage.|Нажмите eventName, дождитесь popup и верните его IPage.|Click eventName, await its popup, and return the IPage.",
    "Зареєструйте очікування до кліку через RunAndWaitForPopupAsync.|Зарегистрируйте ожидание до клика через RunAndWaitForPopupAsync.|Register the wait before the click using RunAndWaitForPopupAsync.",
    'var popup = await page.RunAndWaitForPopupAsync(() => page.GetByText("Open").ClickAsync());',
    name => `<button onclick="window.open('about:blank#ticket')">${name}</button>`,
    'return await page.RunAndWaitForPopupAsync(() => page.GetByRole(AriaRole.Button, new() { Name = eventName }).ClickAsync());',
    'await result.WaitForURLAsync("about:blank#ticket");\nCheck(page.IsClosed, false);\nawait result.CloseAsync();',
)
popup.signature = "public static async Task<IPage> Solve(IPage page, string eventName)"

const newTab = scenario(
    "Незалежна вкладка|Независимая вкладка|Independent tab",
    "Вкладка має належати тому самому контексту, але зберігати власний документ.|Вкладка должна принадлежать тому же контексту и иметь собственный документ.|A second tab shares a context but has its own document.",
    "Створіть вкладку в page.Context, додайте h1 з eventName і поверніть її. Не замінюйте початковий документ.|Создайте вкладку в page.Context, добавьте h1 с eventName и верните её. Сохраните исходную страницу.|Create a page in page.Context, set an h1 containing eventName, and return it. Keep the original document.",
    "Використайте page.Context.NewPageAsync та HTML-кодування динамічного тексту.|Используйте page.Context.NewPageAsync и HTML-кодирование динамического текста.|Use page.Context.NewPageAsync and HTML-encode dynamic text.",
    'var tab = await page.Context.NewPageAsync();',
    () => '<h1>Home</h1>',
    'var tab = await page.Context.NewPageAsync();\nawait tab.SetContentAsync($"<h1>{System.Net.WebUtility.HtmlEncode(eventName)}</h1>");\nreturn tab;',
    'Check(result.Context, page.Context);\nawait Expect(result.GetByRole(AriaRole.Heading)).ToHaveTextAsync({event});\nawait Expect(page.GetByRole(AriaRole.Heading)).ToHaveTextAsync("Home");\nawait result.CloseAsync();',
)
newTab.signature = "public static async Task<IPage> Solve(IPage page, string eventName)"

const dialog = scenario(
    "Браузерний діалог|Диалог браузера|Browser confirmation",
    "Застосунок чекає підтвердження браузерного діалогу.|Приложение ждёт подтверждения браузерного диалога.|The app waits for a browser confirmation.",
    "Перед натисканням eventName підпишіться на Dialog і підтвердьте діалог через AcceptAsync.|Перед нажатием eventName обработайте Dialog через AcceptAsync.|Handle Dialog with AcceptAsync before clicking eventName.",
    "Відпишіться від обробника у finally, щоб наступна дія не успадкувала його.|Отпишитесь от обработчика в finally, чтобы следующая операция его не унаследовала.|Remove the handler in finally so later actions do not inherit it.",
    'page.Dialog += handler;\n// Trigger the action, then unsubscribe.',
    name => `<button onclick="if(confirm('Confirm?')) document.querySelector('output').textContent=this.textContent">${name}</button><output role="status"></output>`,
    'EventHandler<IDialog> handler = async (_, dialog) => await dialog.AcceptAsync();\npage.Dialog += handler;\ntry { await page.GetByRole(AriaRole.Button, new() { Name = eventName }).ClickAsync(); }\nfinally { page.Dialog -= handler; }',
    statusCheck,
)

const scoped = scenario(
    "Кнопка в потрібній картці|Кнопка внутри нужной карточки|Button inside the right card",
    "Сусідні картки мають однакову кнопку Reserve.|У соседних карточек одноимённые кнопки Reserve.|Neighboring cards have identically named Reserve buttons.",
    "Знайдіть article з потрібною назвою eventName і натисніть Reserve тільки в ньому.|Найдите article с названием eventName и нажмите Reserve только в нём.|Find the eventName article and click Reserve inside it.",
    "Спочатку звузьте область пошуку, потім шукайте кнопку.|Сначала сузьте область поиска, затем найдите кнопку.|Scope the locator before looking for the button.",
    'var card = page.GetByRole(AriaRole.Article, new() { Name = "Selected", Exact = true });',
    name => `<article aria-label="Other"><button onclick="document.querySelector('output').textContent='Other'">Reserve</button></article><article aria-label="${name}"><button onclick="document.querySelector('output').textContent=this.parentElement.getAttribute('aria-label')">Reserve</button></article><output role="status"></output>`,
    'await page.GetByRole(AriaRole.Article, new() { Name = eventName, Exact = true }).GetByRole(AriaRole.Button, new() { Name = "Reserve" }).ClickAsync();',
    statusCheck,
)

const iframe = scenario(
    "Локатор у фреймі|Локатор внутри фрейма|Locator inside iframe",
    "Керування вбудоване в окремий iframe.|Элемент находится внутри отдельного iframe.|The control lives inside an embedded iframe.",
    "Натисніть кнопку eventName усередині iframe#registration і поверніть текст Status усередині цього фрейму.|Нажмите eventName внутри iframe#registration и верните текст Status внутри фрейма.|Click eventName in iframe#registration and return its Status text.",
    "FrameLocator створює область для локаторів усередині iframe.|FrameLocator задаёт область поиска внутри iframe.|FrameLocator scopes locators to the embedded document.",
    'var frame = page.FrameLocator("#embedded");',
    name => `<button>${name}</button><iframe id="registration" srcdoc="<button onclick=&quot;document.querySelector('output').textContent=this.textContent&quot;>${name}</button><output role='status'></output>"></iframe>`,
    'var frame = page.FrameLocator("#registration");\nawait frame.GetByRole(AriaRole.Button, new() { Name = eventName }).ClickAsync();\nreturn await frame.GetByRole(AriaRole.Status).InnerTextAsync();',
    'Check(result, {event});',
)
iframe.signature = "public static async Task<string> Solve(IPage page, string eventName)"

const tableRead = scenario(
    "Ціна в рядку таблиці|Цена в строке таблицы|Read price from a row",
    "Порядок рядків таблиці змінюється після сортування.|Порядок строк таблицы меняется после сортировки.|Sorting may reorder table rows.",
    "Знайдіть рядок за назвою eventName й поверніть текст клітинки з test ID price.|Найдите строку по eventName и верните текст ячейки с test ID price.|Find the row by eventName and return the text of its price cell.",
    "Використайте Filter з HasText і шукайте клітинку у знайденому рядку.|Используйте Filter с HasText и ищите ячейку в найденной строке.|Filter the row before selecting its cell.",
    'var rows = page.GetByRole(AriaRole.Row);',
    name => `<table><tr><td>Other</td><td data-testid="price">AED 8</td></tr><tr><td>${name}</td><td data-testid="price">AED ${name.length + 10}</td></tr></table>`,
    'return await page.GetByRole(AriaRole.Row).Filter(new() { HasText = eventName }).GetByTestId("price").InnerTextAsync();',
    'Check(result, "AED " + {event}.Length + 10);',
)
tableRead.verify = 'Check(result, "AED " + ({event}.Length + 10));'
tableRead.signature = "public static async Task<string> Solve(IPage page, string eventName)"

const tableSelect = scenario(
    "Вибір запису в таблиці|Выбор записи в таблице|Select a table record",
    "У таблиці кожний рядок має прапорець вибору.|В таблице у каждой строки есть флажок выбора.|Every row contains a selection checkbox.",
    "Виберіть лише рядок eventName. Інший рядок має залишитися невибраним.|Отметьте строку eventName. Оставьте другую строку неотмеченной.|Check only the eventName row and leave Other unchecked.",
    "Звузьте пошук до рядка, перед тим як позначати прапорець.|Ограничьте поиск строкой перед установкой флажка.|Scope the checkbox lookup to the intended row.",
    'var row = page.GetByRole(AriaRole.Row).Filter(new() { HasText = "Open" });',
    name => `<table><tr><td>Other</td><td><input type="checkbox"></td></tr><tr><td>${name}</td><td><input type="checkbox"></td></tr></table>`,
    'await page.GetByRole(AriaRole.Row).Filter(new() { HasText = eventName }).GetByRole(AriaRole.Checkbox).CheckAsync();',
    'await Expect(page.GetByRole(AriaRole.Row).Filter(new() { HasText = {event} }).GetByRole(AriaRole.Checkbox)).ToBeCheckedAsync();\nawait Expect(page.GetByRole(AriaRole.Row).Filter(new() { HasText = "Other" }).GetByRole(AriaRole.Checkbox)).Not.ToBeCheckedAsync();',
)

const waitForText = scenario(
    "Асинхронне повідомлення|Асинхронное сообщение|Wait for a status update",
    "Оновлення статусу приходить пізніше за клік.|Статус обновляется после клика с задержкой.|The status updates after the click.",
    "Натисніть Load і дочекайтеся тексту eventName у Status через Expect.|Нажмите Load и дождитесь текста eventName в Status через Expect.|Click Load and use Expect to wait for eventName in Status.",
    "Не використовуйте фіксовану паузу. Expect повторює перевірку.|Не используйте фиксированную паузу. Expect повторяет проверку.|Use a retrying assertion instead of a fixed sleep.",
    'await Assertions.Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync("Ready");',
    name => `<button data-event="${name}" onclick="setTimeout(() => document.querySelector('output').textContent=this.dataset.event, 280)">Load</button><output role="status">Loading</output>`,
    'await page.GetByRole(AriaRole.Button, new() { Name = "Load" }).ClickAsync();\nawait Assertions.Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync(eventName);',
    'Check(await page.GetByRole(AriaRole.Status).InnerTextAsync(), {event});',
)

const waitForButton = scenario(
    "Очікування доступної кнопки|Ожидание доступной кнопки|Wait for an enabled action",
    "Кнопка вмикається після підготовки форми.|Кнопка включается после подготовки формы.|The action is enabled after form preparation.",
    "Натисніть Prepare, а потім eventName. Перевірка прочитає статус.|Нажмите Prepare, затем eventName. Автопроверка прочитает статус.|Click Prepare and then eventName. The checker reads the status.",
    "ClickAsync сам чекає на доступність кнопки.|ClickAsync автоматически ждёт доступности кнопки.|ClickAsync auto-waits for actionability.",
    'await page.GetByRole(AriaRole.Button, new() { Name = "Continue" }).ClickAsync();',
    name => `<button onclick="setTimeout(() => document.querySelector('#target').disabled=false, 280)">Prepare</button><button id="target" disabled onclick="document.querySelector('output').textContent=this.textContent">${name}</button><output role="status"></output>`,
    'await page.GetByRole(AriaRole.Button, new() { Name = "Prepare" }).ClickAsync();\nawait page.GetByRole(AriaRole.Button, new() { Name = eventName }).ClickAsync();',
    statusCheck,
)

const cookie = scenario(
    "Збереження тестової cookie|Установка тестовой cookie|Set a test cookie",
    "Представлення користувача залежить від налаштування його сесії.|Представление пользователя зависит от настройки его сессии.|A user preference is tied to the browser session.",
    "Додайте cookie preferredEvent зі значенням eventName у контекст сторінки для https://course.test.|Добавьте cookie preferredEvent со значением eventName в контекст страницы для https://course.test.|Set preferredEvent to eventName for https://course.test in the current context.",
    "AddCookiesAsync приймає URL як область дії cookie; переходити на адресу не потрібно.|AddCookiesAsync принимает URL как область действия cookie; сетевой переход не нужен.|AddCookiesAsync accepts a URL as cookie scope without navigation.",
    'await page.Context.AddCookiesAsync(new[] { new Cookie { Name = "theme", Value = "dark", Url = "https://course.test" } });',
    () => "<p>Session fixture</p>",
    'await page.Context.AddCookiesAsync(new[] { new Cookie { Name = "preferredEvent", Value = eventName, Url = "https://course.test" } });',
    'Check((await page.Context.CookiesAsync(new[] { "https://course.test" })).Single(c => c.Name == "preferredEvent").Value, {event});',
)

const isolated = scenario(
    "Ізольована сесія|Изолированная сессия|Isolated session",
    "Новий користувач не має успадкувати налаштування іншого.|Новый пользователь не должен наследовать настройки другого.|A new user should not inherit another user's preferences.",
    "Створіть і поверніть IPage у новому BrowserContext того самого браузера. Вихідна вкладка має залишитися відкритою.|Создайте и верните IPage в новом BrowserContext того же браузера. Исходная вкладка остаётся открытой.|Return an IPage from a new BrowserContext in the same browser. Keep the source page open.",
    "Створення нової вкладки у старому контексті не ізолює cookie.|Новая вкладка в старом контексте разделяет cookie.|A second tab in the same context shares cookies.",
    'var newContext = await page.Context.Browser!.NewContextAsync();',
    () => "<p>First user</p>",
    'return await (await page.Context.Browser!.NewContextAsync()).NewPageAsync();',
    'Check(ReferenceEquals(result.Context, page.Context), false);\nCheck(page.IsClosed, false);\nawait result.Context.CloseAsync();',
)
isolated.signature = "public static async Task<IPage> Solve(IPage page, string eventName)"

const reusable = {
    ...scoped,
    title: "Об’єкт картки події|Объект карточки события|Event card component",
    context: "Дії з карткою повторюються в різних тестах. Компонент інкапсулює локатор кореня та дії всередині нього.|Действия с карточкой повторяются в разных тестах. Объект компонента хранит корневой локатор и управляет действиями внутри.|Card interactions repeat across tests. A component object stores the root locator and exposes actions.",
    instructions: "Створіть вкладений клас EventCard, який отримує ILocator кореня в конструкторі й має ReserveAsync. У Solve знайдіть картку за eventName й викличте метод.|Создайте вложенный класс EventCard с ILocator корня в конструкторе и методом ReserveAsync. В Solve найдите карточку eventName и вызовите метод.|Create a nested EventCard with an ILocator constructor and ReserveAsync method. In Solve, locate eventName and delegate to the component.",
    hint: "Вкладений клас можна додати після методу Solve.|Вложенный класс можно добавить после метода Solve.|Define the nested class after Solve.",
    reference: 'var root = page.GetByRole(AriaRole.Article, new() { Name = eventName, Exact = true });\nawait new EventCard(root).ReserveAsync();\n    }\n\n    public sealed class EventCard(ILocator root)\n    {\n        public Task ReserveAsync() => root.GetByRole(AriaRole.Button, new() { Name = "Reserve" }).ClickAsync();',
    verify: 'Check(typeof(Solution.EventCard).GetConstructor(new[] { typeof(ILocator) }) != null, true);\n' + scoped.verify,
}

const configured = scenario(
    "Типізовані налаштування|Типизированные настройки|Typed launch options",
    "Налаштування запуску мають бути окремі від тестових даних.|Настройки запуска стоит хранить отдельно от данных теста.|Launch settings belong apart from test data.",
    "Поверніть BrowserNewContextOptions з Locale = eventName та IgnoreHTTPSErrors = false.|Верните BrowserNewContextOptions с Locale = eventName и IgnoreHTTPSErrors = false.|Return BrowserNewContextOptions with Locale = eventName and IgnoreHTTPSErrors = false.",
    "Використайте ініціалізатор типу.|Используйте инициализатор объекта.|Use an object initializer.",
    'var options = new BrowserNewContextOptions { Locale = "en-US" };',
    () => '<p>Configuration input</p>',
    'return Task.FromResult(new BrowserNewContextOptions { Locale = eventName, IgnoreHTTPSErrors = false });',
    'Check(result.Locale, {event});\nCheck(result.IgnoreHTTPSErrors, (bool?)false);',
)
configured.signature = "public static Task<BrowserNewContextOptions> Solve(IPage page, string eventName)"

const screenshot = scenario(
    "Знімок стану сторінки|Снимок состояния страницы|Capture evidence",
    "До звіту про дефект потрібен PNG поточного стану.|К отчёту о дефекте нужен PNG текущего состояния.|A defect report needs a PNG of the current state.",
    "Поверніть байти PNG зі ScreenshotAsync. Не пишіть на диск.|Верните байты PNG из ScreenshotAsync. Сохранять файл на диск не требуется.|Return the PNG bytes from ScreenshotAsync in memory.",
    "Укажіть тип ScreenshotType.Png явно.|Укажите ScreenshotType.Png явно.|Set ScreenshotType.Png explicitly.",
    'var bytes = await page.ScreenshotAsync(new() { Type = ScreenshotType.Png });',
    name => `<h1>${name}</h1>`,
    'return await page.ScreenshotAsync(new() { Type = ScreenshotType.Png });',
    'Check(result.Length > 8, true);\nCheck(Convert.ToHexString(result.AsSpan(0, 8)), "89504E470D0A1A0A");',
)
screenshot.signature = "public static async Task<byte[]> Solve(IPage page, string eventName)"

const consoleCapture = scenario(
    "Збір повідомлень консолі|Сбор сообщений консоли|Collect console messages",
    "Діагностика помилки потребує повідомлення з браузерної консолі.|Для диагностики нужен текст из консоли браузера.|Diagnosis needs the browser console message.",
    "Натисніть Log, дочекайтеся console event і поверніть повідомлення Text.|Нажмите Log, дождитесь события консоли и верните Text сообщения.|Click Log, wait for the console event, and return its Text.",
    "RunAndWaitForConsoleMessageAsync підписується до виконання дії.|RunAndWaitForConsoleMessageAsync подписывается до действия.|RunAndWaitForConsoleMessageAsync registers the listener before the action.",
    'var message = await page.RunAndWaitForConsoleMessageAsync(() => page.GetByText("Trigger").ClickAsync());',
    name => `<button data-event="${name}" onclick="console.warn(this.dataset.event)">Log</button>`,
    'var message = await page.RunAndWaitForConsoleMessageAsync(() => page.GetByRole(AriaRole.Button, new() { Name = "Log" }).ClickAsync());\nreturn message.Text;',
    'Check(result, {event});',
)
consoleCapture.signature = "public static async Task<string> Solve(IPage page, string eventName)"

const checkout = scenario(
    "Бронювання від вибору до підтвердження|Бронирование от выбора до подтверждения|Reservation from selection to confirmation",
    "Гість обирає подію, вказує кількість місць і підтверджує бронювання.|Гость выбирает событие, указывает число мест и подтверждает бронь.|A guest chooses an event, sets the quantity, and confirms a reservation.",
    "Оберіть у Event значення за підписом eventName, встановіть Quantity=2 і натисніть Confirm. Дочекайтеся Status у форматі назва × 2.|Выберите в Event пункт с подписью eventName, установите Quantity=2 и нажмите Confirm. Дождитесь Status в формате название × 2.|Select eventName in Event, choose Quantity 2, and click Confirm. Wait for Status formatted as event name × 2.",
    "Перевірте підтвердження через Expect після дій, а не тільки наявність кнопки.|Проверьте подтверждение через Expect после действий.|Assert the confirmation after taking the actions.",
    'await page.GetByLabel("Quantity").SelectOptionAsync("2");',
    name => `<label>Event <select id="event"><option>Other</option><option>${name}</option></select></label><label>Quantity <select id="qty"><option>1</option><option>2</option></select></label><button onclick="document.querySelector('output').textContent=document.querySelector('#event').value+' × '+document.querySelector('#qty').value">Confirm</button><output role="status"></output>`,
    'await page.GetByLabel("Event").SelectOptionAsync(new SelectOptionValue { Label = eventName });\nawait page.GetByLabel("Quantity").SelectOptionAsync("2");\nawait page.GetByRole(AriaRole.Button, new() { Name = "Confirm" }).ClickAsync();\nawait Assertions.Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync(eventName + " × 2");',
    'await Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync({event} + " × 2");',
)

const guest = scenario(
    "Реєстрація гостя з перевіркою згоди|Регистрация гостя с проверкой согласия|Guest registration with consent",
    "Форма реєстрації вимагає ім’я та явну згоду.|Форма регистрации требует имя и явное согласие.|Registration requires a display name and explicit consent.",
    "Заповніть Name значенням eventName, позначте I agree, надішліть локальну форму через Register та дочекайтеся Status.|Заполните Name значением eventName, отметьте I agree, отправьте локальную форму через Register и дождитесь Status.|Fill Name with eventName, check I agree, submit the local form with Register, and wait for Status.",
    "Зберіть введення, вибір та очікування у єдиний сценарій.|Объедините ввод, выбор и ожидание в один сценарий.|Combine input, selection, and a retrying assertion.",
    'await page.GetByLabel("I agree").CheckAsync();',
    () => '<form onsubmit="event.preventDefault();document.querySelector(\'output\').textContent=this.elements.person.value"><label>Name <input name="person" required></label><label><input type="checkbox" required> I agree</label><button>Register</button></form><output role="status"></output>',
    'await page.GetByLabel("Name").FillAsync(eventName);\nawait page.GetByLabel("I agree").CheckAsync();\nawait page.GetByRole(AriaRole.Button, new() { Name = "Register" }).ClickAsync();\nawait Assertions.Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync(eventName);',
    statusCheck,
)

const groups: Array<Array<[Scenario, number]>> = [
    [[assertionText, 5], [assertionDisabled, 5], [assertionVisible, 5]],
    [[popup, 5], [newTab, 4], [dialog, 4]],
    [[scoped, 6], [iframe, 6]],
    [[tableRead, 5], [tableSelect, 5]],
    [[waitForText, 5], [waitForButton, 5]],
    [[cookie, 5], [isolated, 5]],
    [[reusable, 5], [configured, 5]],
    [[screenshot, 5], [consoleCapture, 5]],
    [[checkout, 5], [guest, 5]],
]

export const advancedLessons = groups.map((definitions, index) =>
    definitions.flatMap(([definition, count]) => values.slice(0, count).map(value => build(definition, value, index + 2))),
)
