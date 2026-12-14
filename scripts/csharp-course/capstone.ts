import { readFileSync } from "node:fs"
import { join } from "node:path"
import { cs, lesson, localized, type Lesson } from "./lesson"

const fixture = readFileSync(join(__dirname, "../../public/csharp-capstone.html"), "utf8")
const prepare = "await page.SetContentAsync(" + cs(fixture) + ");\n"
const projectLink = "[Event Desk](/csharp-capstone.html)"

function checkpoint(options: {
    title: string, theory: string, instruction: string, hint: string, pitfall: string, acceptance: string,
    steps: string[], signature: string, example: string, reference: string, verify: string,
}): Lesson {
    return lesson({
        title: localized(options.title),
        context: [
            "Випускний проєкт. На локальному стенді " + projectLink + " дві незалежні форми: City Run із 3 місцями та Night Trail з 1 місцем.",
            "Выпускной проект. На локальном стенде " + projectLink + " две независимые формы: City Run с 3 местами и Night Trail с 1 местом.",
            "Capstone. The local " + projectLink + " fixture has two independent forms: City Run with 3 seats and Night Trail with 1 seat.",
        ],
        theory: localized(options.theory),
        hint: localized(options.hint),
        pitfall: localized(options.pitfall),
        instruction: localized(options.instruction),
        acceptance: localized(options.acceptance),
        steps: options.steps.map(localized),
        signature: options.signature,
        example: options.example,
        verify: prepare + options.verify,
        reference: options.reference,
        browser: true,
    })
}

export const capstone: Record<number, Record<number, Lesson>> = {
    8: {
        5: checkpoint({
            title: "Event Desk. Об’єкт форми бронювання|Event Desk. Объект формы бронирования|Event Desk. Booking form object",
            theory: "Компонент отримує кореневий ILocator. Пошук усередині кореня дозволяє працювати з двома однаковими формами на сторінці.|Компонент получает корневой ILocator. Поиск внутри корня позволяет работать с двумя одинаковыми формами на одной странице.|Give the component a root ILocator. Child locators remain scoped even when two identical forms appear on one page.",
            hint: "Знайдіть форму за роллю й точним іменем eventName + \" booking\".|Найдите форму по роли и точному имени eventName + \" booking\".|Find the form by role and exact accessible name eventName + \" booking\".",
            pitfall: "Локатор від Page бачить обидві кнопки Reserve і робить дію неоднозначною.|Локатор от Page находит обе кнопки Reserve и делает действие неоднозначным.|A page-level Reserve locator matches both forms.",
            instruction: "Реалізуйте вкладений клас BookingForm з методом ReserveAsync. У BookAsync створіть об’єкт для потрібної форми.|Реализуйте вложенный класс BookingForm с методом ReserveAsync. В BookAsync создайте объект для нужной формы.|Implement a nested BookingForm with ReserveAsync. In BookAsync, construct it for the requested form.",
            acceptance: "Night Trail, 1 → Reserved: Night Trail × 1. Після цього City Run, 2 → Reserved: City Run × 2.|Night Trail, 1 → Reserved: Night Trail × 1. Следом City Run, 2 → Reserved: City Run × 2.|Night Trail, 1 → Reserved: Night Trail × 1. Then City Run, 2 → Reserved: City Run × 2.",
            steps: [
                "Створіть BookingForm(ILocator root).|Создайте BookingForm(ILocator root).|Create BookingForm(ILocator root).",
                "У ReserveAsync оберіть Quantity та натисніть Reserve у межах root.|В ReserveAsync выберите Quantity и нажмите Reserve внутри root.|In ReserveAsync, select Quantity and click Reserve within root.",
            ],
            signature: "public static async Task BookAsync(IPage page, string eventName, string quantity)",
            example: 'var dialog = page.GetByRole(AriaRole.Dialog, new() { Name = "Edit", Exact = true });\nawait dialog.GetByRole(AriaRole.Button, new() { Name = "Save" }).ClickAsync();',
            reference: 'var root = page.GetByRole(AriaRole.Form, new() { Name = eventName + " booking", Exact = true });\nawait new BookingForm(root).ReserveAsync(quantity);\n    }\n\n    public sealed class BookingForm(ILocator root)\n    {\n        public async Task ReserveAsync(string quantity)\n        {\n            await root.GetByLabel("Quantity").SelectOptionAsync(quantity);\n            await root.GetByRole(AriaRole.Button, new() { Name = "Reserve" }).ClickAsync();\n        }',
            verify: 'Check(typeof(Solution.BookingForm).GetConstructor(new[] { typeof(ILocator) }) != null, true);\nawait Solution.BookAsync(page, "Night Trail", "1");\nawait Expect(page.GetByRole(AriaRole.Form, new() { Name = "Night Trail booking" }).GetByRole(AriaRole.Status)).ToHaveTextAsync("Reserved: Night Trail × 1");\nawait Solution.BookAsync(page, "City Run", "2");\nawait Expect(page.GetByRole(AriaRole.Form, new() { Name = "City Run booking" }).GetByRole(AriaRole.Status)).ToHaveTextAsync("Reserved: City Run × 2");',
        }),
        10: checkpoint({
            title: "Event Desk. Типізований стан доступності|Event Desk. Типизированная доступность|Event Desk. Typed availability",
            theory: "Об’єкт сторінки повертає дані. Тест порівнює їх з очікуваннями та не залежить від HTML поза локатором.|Объект страницы возвращает данные. Тест сравнивает их с ожиданиями и не зависит от HTML за пределами локатора.|Return page state as data and keep assertions in the test. The caller does not need to know the DOM structure.",
            hint: "Отримайте текст remaining із потрібної форми та перетворіть на int.|Получите текст remaining из нужной формы и преобразуйте в int.|Read remaining from the requested form and parse it as an int.",
            pitfall: "Доступність залежить від залишку зараз, а не від початкового значення події.|Доступность зависит от текущего остатка, поэтому нельзя подставлять исходное значение события.|Availability depends on the current DOM value, including bookings already made.",
            instruction: "Поверніть пару (Remaining, CanReserve) для вказаної події й кількості.|Верните пару (Remaining, CanReserve) для указанного события и количества.|Return (Remaining, CanReserve) for the requested event and quantity.",
            acceptance: "City Run, 2 → (3, true). Night Trail, 2 → (1, false). Після бронювання 2 місць City Run, 2 → (1, false).|City Run, 2 → (3, true). Night Trail, 2 → (1, false). После бронирования 2 мест City Run, 2 → (1, false).|City Run, 2 → (3, true). Night Trail, 2 → (1, false). After booking 2 City Run seats, City Run, 2 → (1, false).",
            steps: [
                "Обмежте пошук формою події.|Ограничьте поиск формой события.|Scope the locator to the event form.",
                "Прочитайте залишок. Поверніть true для додатної кількості, що не перевищує залишок.|Прочитайте остаток. Верните true для положительного количества в пределах остатка.|Read the remaining seats. Return true only for a positive quantity within capacity.",
            ],
            signature: "public static async Task<(int Remaining, bool CanReserve)> ReadAvailability(IPage page, string eventName, int quantity)",
            example: 'string text = await page.GetByTestId("count").InnerTextAsync();\nint count = int.Parse(text);',
            reference: 'var form = page.GetByRole(AriaRole.Form, new() { Name = eventName + " booking", Exact = true });\nint remaining = int.Parse(await form.GetByTestId("remaining").InnerTextAsync());\nreturn (remaining, quantity > 0 && quantity <= remaining);',
            verify: 'Check(await Solution.ReadAvailability(page, "City Run", 2), (3, true));\nCheck(await Solution.ReadAvailability(page, "Night Trail", 2), (1, false));\nCheck(await Solution.ReadAvailability(page, "Night Trail", 0), (1, false));\nvar city = page.GetByRole(AriaRole.Form, new() { Name = "City Run booking" });\nawait city.GetByLabel("Quantity").SelectOptionAsync("2");\nawait city.GetByRole(AriaRole.Button, new() { Name = "Reserve" }).ClickAsync();\nCheck(await Solution.ReadAvailability(page, "City Run", 2), (1, false));',
        }),
    },
    9: {
        5: checkpoint({
            title: "Event Desk. Доказ відмови в консолі|Event Desk. Доказательство отказа в консоли|Event Desk. Capture rejection evidence",
            theory: "Подію консолі потрібно чекати до кліку. Фільтр за типом допомагає ігнорувати службові повідомлення.|Ожидание события консоли регистрируется до клика. Фильтр по типу помогает пропустить служебные сообщения.|Register the console wait before clicking, and use a predicate to ignore unrelated messages.",
            hint: "Використайте RunAndWaitForConsoleMessageAsync з Predicate для warning.|Используйте RunAndWaitForConsoleMessageAsync с Predicate для warning.|Use RunAndWaitForConsoleMessageAsync with a warning predicate.",
            pitfall: "Початок очікування після Reserve може пропустити синхронне повідомлення.|Ожидание после Reserve может пропустить синхронное сообщение.|Waiting after Reserve can miss the synchronous console message.",
            instruction: "Запросіть завелику кількість і поверніть текст діагностичного попередження.|Запросите больше мест, чем доступно, и верните текст диагностического предупреждения.|Request a quantity over capacity and return the diagnostic warning text.",
            acceptance: "Night Trail, 2 → capacity-exceeded:Night Trail. City Run, 4 → capacity-exceeded:City Run.|Night Trail, 2 → capacity-exceeded:Night Trail. City Run, 4 → capacity-exceeded:City Run.|Night Trail, 2 → capacity-exceeded:Night Trail. City Run, 4 → capacity-exceeded:City Run.",
            steps: [
                "Знайдіть форму потрібної події й виберіть кількість.|Найдите форму нужного события и выберите количество.|Locate the requested event form and select quantity.",
                "Дочекайтеся warning під час натискання Reserve і поверніть його Text.|Дождитесь warning во время нажатия Reserve и верните Text сообщения.|Await the warning while clicking Reserve and return its Text.",
            ],
            signature: "public static async Task<string> CaptureRejection(IPage page, string eventName, string quantity)",
            example: 'var log = await page.RunAndWaitForConsoleMessageAsync(() => button.ClickAsync());\nConsole.WriteLine(log.Text);',
            reference: 'var form = page.GetByRole(AriaRole.Form, new() { Name = eventName + " booking", Exact = true });\nawait form.GetByLabel("Quantity").SelectOptionAsync(quantity);\nvar log = await page.RunAndWaitForConsoleMessageAsync(() => form.GetByRole(AriaRole.Button, new() { Name = "Reserve" }).ClickAsync(), new() { Predicate = entry => entry.Type == "warning" });\nreturn log.Text;',
            verify: 'Check(await Solution.CaptureRejection(page, "Night Trail", "2"), "capacity-exceeded:Night Trail");\nCheck(await Solution.CaptureRejection(page, "City Run", "4"), "capacity-exceeded:City Run");',
        }),
        10: checkpoint({
            title: "Event Desk. Trace навіть при збої|Event Desk. Trace даже при сбое|Event Desk. Trace on failure",
            theory: "Trace додає до звіту послідовність дій і стан DOM. StopAsync у finally зберігає ZIP навіть при винятку.|Trace добавляет к отчёту последовательность действий и состояние DOM. StopAsync в finally сохраняет ZIP даже при исключении.|Trace records actions and DOM snapshots. Stopping in finally preserves the ZIP when the scenario throws.",
            hint: "Увімкніть Screenshots та Snapshots, потім передайте tracePath у TracingStopOptions.|Включите Screenshots и Snapshots, затем передайте tracePath в TracingStopOptions.|Enable Screenshots and Snapshots, then pass tracePath in TracingStopOptions.",
            pitfall: "catch без повторного throw приховує помилку сценарію, і CI може показати успіх.|catch без повторного throw скрывает ошибку сценария, и CI может показать успех.|Swallowing the action's exception makes the test appear to pass.",
            instruction: "Реалізуйте обгортку TraceScenario, яка записує передану дію та зберігає ZIP.|Реализуйте обёртку TraceScenario, которая записывает переданное действие и сохраняет ZIP.|Wrap the supplied scenario with tracing and write its ZIP.",
            acceptance: "Раннер перевірить архів і запис дії як для успіху, так і для передбаченого винятку.|Раннер проверяет архив и запись действия при успехе и при искусственном исключении.|The runner checks the action and archive for both success and a deliberate exception.",
            steps: [
                "Запустіть tracing до action.|Запустите tracing до action.|Start tracing before the action.",
                "Виконайте action і зупиніть tracing у finally.|Выполните action и остановите tracing в finally.|Run the action and stop tracing in finally.",
            ],
            signature: "public static async Task TraceScenario(IPage page, Func<Task> action, string tracePath)",
            example: 'await page.Context.Tracing.StartAsync(new() { Snapshots = true });',
            reference: 'await page.Context.Tracing.StartAsync(new() { Snapshots = true, Screenshots = true });\ntry { await action(); }\nfinally { await page.Context.Tracing.StopAsync(new() { Path = tracePath }); }',
            verify: `foreach (var fail in new[] { false, true })
{
    var tracePath = Path.Combine(Path.GetTempPath(), Guid.NewGuid() + ".zip");
    var initialError = new InvalidOperationException("fixture-failure");
    bool propagated = false;
    int calls = 0;
    try
    {
        await Solution.TraceScenario(page, async () =>
        {
            calls++;
            await page.GetByRole(AriaRole.Heading, new() { Name = "Event Desk" }).ClickAsync();
            if (fail) throw initialError;
        }, tracePath);
    }
    catch (InvalidOperationException error) when (ReferenceEquals(error, initialError)) { propagated = true; }
    Check(calls, 1);
    Check(propagated, fail);
    using (var archive = System.IO.Compression.ZipFile.OpenRead(tracePath))
        Check(archive.Entries.Any(entry => entry.Name.EndsWith(".trace")), true);
    File.Delete(tracePath);
}`,
        }),
    },
    10: {
        5: checkpoint({
            title: "Event Desk. Успішне бронювання|Event Desk. Успешное бронирование|Event Desk. Successful booking",
            theory: "Регресійний тест перевіряє повідомлення і стан після дії. Для цієї форми успіх означає підтвердження, зменшений залишок і відсутність помилки.|Регрессионный тест проверяет сообщение и состояние после действия. Успех формы означает подтверждение, уменьшенный остаток и отсутствие ошибки.|A regression test checks the confirmation and the resulting state. This form must show confirmation, reduce capacity, and hide the error.",
            hint: "Залишок перевіряйте всередині тієї самої форми, де виконано бронювання.|Проверяйте остаток внутри той же формы, где выполнено бронирование.|Assert remaining seats within the form that received the booking.",
            pitfall: "Сам текст підтвердження не показує, що залишок змінився.|Текст подтверждения сам по себе не доказывает, что остаток изменился.|Confirmation alone cannot show that capacity was updated.",
            instruction: "Напишіть позитивний сценарій для довільного eventName, quantity й expectedRemaining з фікстури.|Напишите позитивный сценарий для переданных eventName, quantity и expectedRemaining.|Write a positive scenario for the supplied event, quantity, and expected remaining seats.",
            acceptance: "Якщо заброньовано 2 з 3 місць City Run, видно Reserved: City Run × 2, залишок 1, alert приховано.|Если забронировано 2 из 3 мест City Run, видны Reserved: City Run × 2 и остаток 1, alert скрыт.|Booking 2 of 3 City Run seats shows Reserved: City Run × 2, leaves 1, and hides the alert.",
            steps: [
                "Оберіть кількість і натисніть Reserve в потрібній формі.|Выберите количество и нажмите Reserve в нужной форме.|Select the quantity and click Reserve inside the intended form.",
                "Перевірте точний статус, залишок і прихований alert.|Проверьте точный статус, остаток и скрытый alert.|Assert the exact status, remaining seats, and hidden alert.",
            ],
            signature: "public static async Task ConfirmBooking(IPage page, string eventName, string quantity, string expectedRemaining)",
            example: 'await Assertions.Expect(form.GetByRole(AriaRole.Status)).ToHaveTextAsync("Saved");',
            reference: 'var form = page.GetByRole(AriaRole.Form, new() { Name = eventName + " booking", Exact = true });\nawait form.GetByLabel("Quantity").SelectOptionAsync(quantity);\nawait form.GetByRole(AriaRole.Button, new() { Name = "Reserve" }).ClickAsync();\nawait Assertions.Expect(form.GetByRole(AriaRole.Status)).ToHaveTextAsync($"Reserved: {eventName} × {quantity}");\nawait Assertions.Expect(form.GetByTestId("remaining")).ToHaveTextAsync(expectedRemaining);\nawait Assertions.Expect(form.GetByRole(AriaRole.Alert)).ToBeHiddenAsync();',
            verify: 'await Solution.ConfirmBooking(page, "City Run", "2", "1");\nawait Expect(page.GetByRole(AriaRole.Form, new() { Name = "City Run booking" }).GetByRole(AriaRole.Status)).ToHaveTextAsync("Reserved: City Run × 2");\nawait Solution.ConfirmBooking(page, "Night Trail", "1", "0");\nawait Expect(page.GetByRole(AriaRole.Form, new() { Name = "Night Trail booking" }).GetByTestId("remaining")).ToHaveTextAsync("0");',
        }),
        10: checkpoint({
            title: "Event Desk. Відмова і повторне бронювання|Event Desk. Отказ и повторное бронирование|Event Desk. Rejection and recovery",
            theory: "Негативний тест перевіряє, що невдала дія не змінює дані. Повторна дозволена спроба має прибрати стару помилку й підтвердити бронювання.|Негативный тест проверяет, что отказ не меняет данные. После допустимой повторной попытки старая ошибка должна исчезнуть и появиться подтверждение.|The negative path should preserve state. A valid retry should clear the prior error and confirm the booking.",
            hint: "Збережіть початковий залишок до першої дії. Виконайте обидві спроби в одній формі.|Запомните начальный остаток до первого действия. Выполните обе попытки в одной форме.|Read the initial capacity before the first action. Perform both attempts on the same form.",
            pitfall: "Перезавантаження форми перед повтором приховає дефект очищення помилки.|Перезагрузка формы перед повтором скрывает дефект очистки ошибки.|Reloading between attempts can hide a stale-error defect.",
            instruction: "Запросіть L+1 місць, де L — поточний залишок. Перевірте відмову. Потім забронюйте одне місце в тій самій формі.|Запросите L+1 мест, где L — текущий остаток. Проверьте отказ. Затем забронируйте одно место в той же форме.|Request L+1 seats, where L is the current capacity. Verify rejection, then successfully reserve one seat without reloading.",
            acceptance: "Відмова показує Not enough seats та залишає L. Після повтору alert прихований, статус підтверджує 1 місце, залишок L−1.|Отказ показывает Not enough seats и сохраняет L. После повтора alert скрыт, статус подтверждает 1 место, остаток равен L−1.|The error says Not enough seats and preserves L. After the retry, the alert is hidden, status confirms one seat, and L−1 remains.",
            steps: [
                "Зчитайте доступну кількість і перевірте стан після завеликого запиту.|Считайте остаток и проверьте состояние после превышения.|Read capacity and assert the state after exceeding it.",
                "Виправте кількість у формі та перевірте успішне підтвердження.|Исправьте количество в той же форме и проверьте подтверждение.|Correct the quantity in the same form and assert successful recovery.",
            ],
            signature: "public static async Task VerifyRecovery(IPage page, string eventName)",
            example: 'await Assertions.Expect(form.GetByRole(AriaRole.Alert)).ToHaveTextAsync("Not enough seats");',
            reference: 'var form = page.GetByRole(AriaRole.Form, new() { Name = eventName + " booking", Exact = true });\nvar count = form.GetByTestId("remaining");\nint available = int.Parse(await count.InnerTextAsync());\nvar quantity = form.GetByLabel("Quantity");\nvar reserve = form.GetByRole(AriaRole.Button, new() { Name = "Reserve" });\nawait quantity.SelectOptionAsync((available + 1).ToString());\nawait reserve.ClickAsync();\nawait Assertions.Expect(form.GetByRole(AriaRole.Alert)).ToHaveTextAsync("Not enough seats");\nawait Assertions.Expect(count).ToHaveTextAsync(available.ToString());\nawait Assertions.Expect(form.GetByRole(AriaRole.Status)).ToBeEmptyAsync();\nawait quantity.SelectOptionAsync("1");\nawait reserve.ClickAsync();\nawait Assertions.Expect(form.GetByRole(AriaRole.Alert)).ToBeHiddenAsync();\nawait Assertions.Expect(form.GetByRole(AriaRole.Status)).ToHaveTextAsync($"Reserved: {eventName} × 1");\nawait Assertions.Expect(count).ToHaveTextAsync((available - 1).ToString());',
            verify: 'foreach (var name in new[] { "Night Trail", "City Run" })\n{\n    var form = page.GetByRole(AriaRole.Form, new() { Name = name + " booking", Exact = true });\n    int previous = int.Parse(await form.GetByTestId("remaining").InnerTextAsync());\n    await Solution.VerifyRecovery(page, name);\n    await Expect(form.GetByRole(AriaRole.Status)).ToHaveTextAsync($"Reserved: {name} × 1");\n    await Expect(form.GetByTestId("remaining")).ToHaveTextAsync((previous - 1).ToString());\n}',
        }),
    },
}
