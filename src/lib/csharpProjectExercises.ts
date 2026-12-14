type Copy = [uk: string, ru: string, en: string]

export const crossStackCiTitle = "[CI/CD] GitHub Actions: Пайплайн крос-мовної автоматизації"
export const crossStackCiBrief: Copy = [
    "Налаштуйте матрицю TypeScript, Python і C#/.NET 10 на ubuntu-latest. У кожній гілці встановіть залежності та Chromium інструментами відповідного стеку. Для C# виконайте dotnet build, pwsh -File bin/Debug/net10.0/playwright.ps1 install --with-deps chromium та dotnet test --logger trx --results-directory TestResults. Завантажуйте звіти і trace навіть після збою.",
    "Настройте матрицу TypeScript, Python и C#/.NET 10 на ubuntu-latest. В каждой ветке установите зависимости и Chromium инструментами выбранного стека. Для C# выполните dotnet build, pwsh -File bin/Debug/net10.0/playwright.ps1 install --with-deps chromium и dotnet test --logger trx --results-directory TestResults. Загружайте отчёты и trace даже после сбоя.",
    "Configure a TypeScript, Python, and C#/.NET 10 matrix on ubuntu-latest. Install dependencies and Chromium with the tools for each stack. For C#, run dotnet build, pwsh -File bin/Debug/net10.0/playwright.ps1 install --with-deps chromium, and dotnet test --logger trx --results-directory TestResults. Upload reports and traces even on failure.",
]

type ProjectExercise = {
    id: string
    boardId: 1 | 2 | 3 | 4
    pro?: boolean
    legacyTitle?: string
    fixtureUrl?: string
    title: Copy
    brief: Copy
    method: string
    setup: string
    next: string
}

export const csharpProjectExercises: ProjectExercise[] = [
    {
        id: "platform-csharp-editor",
        boardId: 3,
        legacyTitle: "[C# / .NET] E2E: Взаємодія з тренажером коду та симулятором",
        title: ["Редактор навчального завдання C#", "Редактор учебного задания C#", "C# exercise editor"],
        brief: [
            "Історія. Учень вибирає C# і має одразу отримати відповідний шаблон у редакторі.\n\nПередумови. Підготуйте авторизований тестовий профіль із обраним C# та окремий storage state. Не додавайте його до Git.\n\nСценарій. Відкрийте дашборд і перейдіть до завдання «Межі кількості місць». Знайдіть видиму вкладку Solution.cs і редактор.\n\nПриймання. У редакторі видно IsValidQuantity та TODO. У заголовку редактора відображається C# і .NET 10.\n\nЩо здати. NUnit-тест, який використовує тестовий акаунт і відкриває завдання з дашборда.",
            "История. Ученик выбирает C# и должен получить шаблон своего языка в редакторе.\n\nПредусловия. Подготовьте авторизованный тестовый профиль с выбранным C# и отдельный storage state. Храните его вне Git.\n\nСценарий. Откройте дашборд и перейдите к задаче «Границы количества мест». Найдите видимую вкладку Solution.cs и редактор.\n\nПриёмка. В редакторе видны IsValidQuantity и TODO. В заголовке редактора отображаются C# и .NET 10.\n\nЧто сдать. NUnit-тест, который использует тестовый профиль и открывает задание с дашборда.",
            "Story. A C# learner should open an editor populated with the correct language.\n\nPreconditions. Use an authorized test profile with C# selected and a dedicated storage state. Keep that state out of Git.\n\nScenario. Open the dashboard and follow Ticket quantity bounds. Locate the visible Solution.cs tab and editor.\n\nAcceptance. The editor displays IsValidQuantity and TODO, and the editor header identifies C# and .NET 10.\n\nDeliverable. An NUnit test that opens the task through the learner dashboard.",
        ],
        method: "OpensTheCSharpStarter",
        setup: 'await Page.GotoAsync("https://itplatform-three.vercel.app/ru/dashboard");',
        next: "Configure the test profile's storage state and navigate to the task by title from the dashboard.",
    },
    {
        id: "platform-event-desk-capstone",
        boardId: 3,
        fixtureUrl: "/csharp-capstone.html",
        title: ["Випускний проєкт Event Desk", "Выпускной проект Event Desk", "Event Desk capstone"],
        brief: [
            "Історія. Команда випускає бронювання місць. QA має перевірити, що успішна дія зменшує залишок, а відмова зберігає дані й дозволяє повторити спробу.\n\nСтенд. Завантажте Event Desk з картки. City Run має 3 місця, Night Trail — 1. Покладіть HTML у Fixtures/event-desk.html та додайте CopyToOutputDirectory=PreserveNewest у .csproj. Кожен тест починається зі свіжого Page.\n\nЕтапи. (1) Створіть проєкт NUnit під net10.0 і BookingForm з кореневим ILocator. (2) Покрийте успіх City Run 2 → залишок 1. Покрийте відмову Night Trail 2 → Not enough seats, залишок 1 і порожній статус. У тій самій формі виберіть 1 та перевірте підтвердження, залишок 0 і очищення помилки. (3) Увімкніть trace з DOM snapshots, збережіть унікальний ZIP при збої та завершіть запис у teardown.\n\nCI. Підготуйте GitHub Actions для pull_request. Встановіть .NET 10, зберіть проєкт, встановіть Chromium через playwright.ps1 з bin/Debug/net10.0, виконайте dotnet test --logger trx --results-directory TestResults. Завантажуйте TRX і trace навіть якщо тест впаде.\n\nЩо здати. Pull request з BookingForm, двома тестами, HTML-фікстурою і workflow. Додайте команди запуску в README, посилання на зелений прогін та один trace зі штучно спровокованого збою. Збережіть звичайний прогін зеленим.",
            "История. Команда выпускает бронирование мест. QA должен показать, что успех уменьшает остаток, а отказ сохраняет данные и позволяет повторить попытку.\n\nСтенд. Скачайте Event Desk из карточки. City Run имеет 3 места, Night Trail — 1. Положите HTML в Fixtures/event-desk.html и задайте CopyToOutputDirectory=PreserveNewest в .csproj. Каждый тест начинает со свежей страницы.\n\nЭтапы. (1) Создайте NUnit-проект под net10.0 и BookingForm с корневым ILocator. (2) Покройте успех City Run 2 → остаток 1. Покройте отказ Night Trail 2 → Not enough seats, остаток 1 и пустой статус. В той же форме выберите 1 и проверьте подтверждение, остаток 0 и исчезновение ошибки. (3) Включите trace со снимками DOM, сохраняйте уникальный ZIP при падении и завершайте запись в teardown.\n\nCI. Настройте GitHub Actions для pull_request. Установите .NET 10, соберите проект, установите Chromium через playwright.ps1 из bin/Debug/net10.0 и запустите dotnet test --logger trx --results-directory TestResults. Загружайте TRX и trace даже при неудачном прогоне.\n\nЧто сдать. Pull request с BookingForm, двумя тестами, HTML-фикстурой и workflow. Добавьте в README команды запуска, приложите ссылку на зелёный прогон и один trace с намеренно вызванного сбоя. Обычный прогон должен оставаться зелёным.",
            "Story. The team is releasing seat booking. A successful booking must reduce availability, and a rejected booking must preserve it and allow a retry.\n\nFixture. Download Event Desk from this card. City Run has 3 seats and Night Trail has 1. Save the HTML as Fixtures/event-desk.html and set CopyToOutputDirectory=PreserveNewest in the project. Start every test with a fresh Page.\n\nMilestones. (1) Create an NUnit project targeting net10.0 and implement BookingForm with a root ILocator. (2) Cover City Run 2 → 1 seat remains. For Night Trail 2, assert Not enough seats, 1 remaining, and an empty status. Correct the quantity to 1 in the same form and assert confirmation, no error, and 0 remaining. (3) Enable DOM snapshots in tracing, save a unique ZIP on failure, and stop tracing during teardown.\n\nCI. Configure GitHub Actions for pull_request. Install .NET 10, build, install Chromium via playwright.ps1 in bin/Debug/net10.0, and run dotnet test --logger trx --results-directory TestResults. Upload TRX and trace artifacts even on failure.\n\nDeliverable. A PR containing BookingForm, the two tests, the HTML fixture, and the workflow. Add run instructions, a green CI link, and one trace from a deliberately induced failure. Keep the normal run green.",
        ],
        method: "ReservesSeatsAndUpdatesCapacity",
        setup: 'string fixture = Path.Combine(TestContext.CurrentContext.TestDirectory, "Fixtures", "event-desk.html");\n        await Page.SetContentAsync(await File.ReadAllTextAsync(fixture));',
        next: "Build the BookingForm component and assert confirmation plus remaining seats. Add the rejection-and-recovery test separately.",
    },
    {
        id: "finmore-amount",
        boardId: 1,
        title: ["Межі суми у формі переказу", "Границы суммы в форме перевода", "Transfer form amount boundaries"],
        brief: [
            "Історія. Користувач вводить суму переказу. Якщо поле прийме 0 або більше 5000, помилку він побачить лише наприкінці.\n\nДані та середовище. Локальна HTML-форма зі стартового коду. Поле Amount обов’язкове, приймає цілі числа від 1 до 5000. Жодних реальних платежів.\n\nСценарії. Через TestCase перевірте порожнє значення, 0, 1, 5000, 5001 і 1.5. Щоразу відкривайте чисту форму, заповнюйте Amount і читайте властивість validity цього поля.\n\nПриймання. 1 і 5000 валідні. Для порожнього вводу має спрацювати valueMissing, для 0 — rangeUnderflow, для 5001 — rangeOverflow, для 1.5 — stepMismatch.\n\nЩо здати. Один параметризований NUnit-тест. У результаті dotnet test видно шість випадків.",
            "История. Пользователь вводит сумму перевода. Если поле примет 0 или больше 5000, ошибку он увидит слишком поздно.\n\nДанные и среда. Локальная HTML-форма из шаблона. Обязательное поле Amount принимает целые числа от 1 до 5000. Реальные платежи для задания не нужны.\n\nСценарии. Через TestCase проверьте пустой ввод, 0, 1, 5000, 5001 и 1.5. В каждом случае открывайте чистую форму, заполните Amount и прочитайте свойство validity поля.\n\nПриёмка. 1 и 5000 валидны. Пустой ввод даёт valueMissing, 0 — rangeUnderflow, 5001 — rangeOverflow, 1.5 — stepMismatch.\n\nЧто сдать. Один параметризованный тест NUnit. В результате dotnet test должны быть видны шесть случаев.",
            "Story. A user enters a transfer amount and needs early feedback for invalid input.\n\nFixture. Use the supplied local HTML form. Amount is required and accepts whole values from 1 through 5000. No real payment is part of the scenario.\n\nScenarios. Use TestCase for empty input, 0, 1, 5000, 5001, and 1.5. Start with a clean form, fill Amount, and inspect the field's validity.\n\nAcceptance. 1 and 5000 are valid. Empty input triggers valueMissing, 0 rangeUnderflow, 5001 rangeOverflow, and 1.5 stepMismatch.\n\nDeliverable. One parameterized NUnit test with six identifiable cases in dotnet test output.",
        ],
        method: "TransferAmountBoundaries",
        setup: 'await Page.SetContentAsync("""<label>Amount <input type="number" min="1" max="5000" required></label>""");',
        next: "Fill Amount with input and inspect the validity flag named expectedValidity.",
    },
    {
        id: "finmore-table",
        boardId: 1,
        title: ["Сума в рядку операції", "Сумма в строке операции", "Transaction row amount"],
        brief: [
            "Історія. Сортування історії не має змінювати суму операції, яку бачить користувач.\n\nДані. У локальній таблиці TX-1042 має суму AED 250.00, TX-1043 — AED 50.00. Перевірте обидва порядки рядків.\n\nСценарії. Знайдіть рядок за клітинкою з точним ID. Усередині нього перевірте клітинку суми, потім повторіть для другого запису. Змініть порядок таблиці через другий TestCase.\n\nПриймання. Обидві суми залишаються прив’язаними до своїх ID. Використовуйте один метод пошуку рядка, без Nth або номера рядка.\n\nЩо здати. Два результати TestCase і короткий опис, як перестановка рядків виявляє крихкий локатор.",
            "История. Сортировка истории не должна менять сумму операции, которую видит пользователь.\n\nДанные. В локальной таблице TX-1042 соответствует AED 250.00, TX-1043 — AED 50.00. Проверьте оба порядка строк.\n\nСценарии. Найдите строку по ячейке с точным ID. Внутри строки проверьте сумму, затем проделайте то же со второй записью. Во втором TestCase поменяйте строки местами.\n\nПриёмка. Каждая сумма осталась привязана к своему ID. Оба случая используют один способ поиска строки без Nth или её порядкового номера.\n\nЧто сдать. Два результата TestCase и короткое пояснение, почему перестановка строк выявляет хрупкий локатор.",
            "Story. Sorting history must preserve the amount associated with each transaction.\n\nFixture. TX-1042 is AED 250.00 and TX-1043 is AED 50.00. Exercise both row orders.\n\nScenarios. Locate a row with an exact ID cell and assert its amount within the row. Check the second transaction the same way. Reverse the rows in a second TestCase.\n\nAcceptance. Each ID keeps its expected amount in both orders. Share the row lookup and avoid Nth and positional selectors.\n\nDeliverable. Two identifiable NUnit cases and a short explanation of why the reordered fixture is useful.",
        ],
        method: "TransactionAmountById",
        setup: 'await Page.SetContentAsync("""<table><tr><td>TX-1043</td><td>AED 50.00</td></tr><tr><td>TX-1042</td><td>AED 250.00</td></tr></table>""");',
        next: "Find both rows by their exact IDs and check the amount cell in each row.",
    },
    {
        id: "registration-catalog",
        boardId: 2,
        title: ["Шлях від головної до календаря", "Путь с главной в календарь", "Home to calendar navigation"],
        brief: [
            "Історія. Гість переходить до календаря з вітрини, щоб знайти подію, і повертається до списку рекомендацій.\n\nПередумови. Гостьовий браузер, ширина 1280 px, відкрито головну premieronline.com.\n\nСценарій. Перевірте Upcoming Events. У верхній навігації натисніть Events. Перевірте шлях /calendar, заголовок Events Calendar і видимість поля Search by Event Name or Organiser. Виконайте GoBackAsync.\n\nПриймання. Після повернення відкрито головну сторінку й видно Upcoming Events. Кількість подій не фіксуйте.\n\nЩо здати. Один NUnit-тест із перевірками до переходу, у календарі та після повернення.",
            "История. Гость открывает календарь с витрины, чтобы найти событие, и возвращается к рекомендациям.\n\nПредусловия. Гостевой браузер, ширина 1280 px, открыта главная premieronline.com.\n\nСценарий. Проверьте Upcoming Events. В верхней навигации нажмите Events. Проверьте путь /calendar, заголовок Events Calendar и видимость поля Search by Event Name or Organiser. Выполните GoBackAsync.\n\nПриёмка. После возврата открыта главная и виден Upcoming Events. Количество событий не фиксируйте.\n\nЧто сдать. Один NUnit-тест с проверками до перехода, в календаре и после возврата.",
            "Story. A guest opens the calendar from the homepage and can return to the recommendations.\n\nPreconditions. Guest browser, 1280 px viewport, premieronline.com homepage.\n\nScenario. Verify Upcoming Events, click Events in the top navigation, and assert /calendar, Events Calendar, and the visible Search by Event Name or Organiser field. Call GoBackAsync.\n\nAcceptance. Back navigation restores the homepage and Upcoming Events. Event counts may change and are outside the assertions.\n\nDeliverable. One NUnit test asserting the starting page, calendar, and return state.",
        ],
        method: "OpensCalendarAndReturnsHome",
        setup: 'await Page.GotoAsync("https://www.premieronline.com/");',
        next: "Find Events in the navigation and assert the calendar path, heading, and search field. Then go back and verify the homepage.",
    },
    {
        id: "registration-validation",
        boardId: 2,
        title: ["Підтвердження згоди у формі", "Проверка согласия в форме", "Registration consent validation"],
        brief: [
            "Історія. Форма реєстрації не повинна приймати неявну згоду з правилами.\n\nДані. Локальна форма зі зразка містить обов’язковий прапорець I agree і кнопку Register.\n\nСценарії. Натисніть Register до згоди. Перевірте, що форма невалідна і статус не з’явився. Позначте I agree, повторіть дію й дочекайтесь Registration confirmed.\n\nПриймання. Без згоди подія submit не формує підтвердження. Після згоди форма валідна, а Role Status має точний текст Registration confirmed.\n\nЩо здати. Два незалежні NUnit-тести з результатами прогону.",
            "История. Форма регистрации должна принимать только явное согласие с правилами.\n\nДанные. Локальная форма из шаблона содержит обязательный флажок I agree и кнопку Register.\n\nСценарии. Нажмите Register без согласия. Проверьте, что форма невалидна и статус не появился. Отметьте I agree, нажмите Register и дождитесь Registration confirmed.\n\nПриёмка. Без согласия отправка не создаёт подтверждения. После согласия форма валидна, а элемент с ролью Status содержит точный текст Registration confirmed.\n\nЧто сдать. Два независимых теста NUnit с результатами прогона.",
            "Story. Registration requires explicit consent.\n\nFixture. The supplied local form has a required I agree checkbox and a Register button.\n\nScenarios. Click Register without consent and verify invalid form state and no confirmation. In a separate test, check I agree, click Register, and wait for Registration confirmed.\n\nAcceptance. Missing consent blocks confirmation. With consent, the form is valid and Status is exactly Registration confirmed.\n\nDeliverable. Two independent NUnit cases with a run report.",
        ],
        method: "ConsentControlsValidity",
        setup: 'await Page.SetContentAsync("""<form><label><input type="checkbox" required> I agree</label></form>""");',
        next: "Apply the consent flag, click Register, and assert form validity and expectedStatus.",
    },
    {
        id: "platform-certificate",
        boardId: 3,
        title: ["Навички у зразку сертифіката C#", "Навыки в образце сертификата C#", "C# sample certificate skills"],
        brief: [
            "Історія. Роботодавець відкриває публічний зразок, щоб зрозуміти, який стек підтверджує сертифікат.\n\nСценарій. У гостьовому контексті відкрийте /en/verify/sample-csharp. Перевірте, що URL зберігає sample-csharp, у заголовку видно Associate, а серед компетенцій — C# for QA.\n\nНегативний випадок. У списку компетенцій не має бути точного тексту TypeScript for QA. Відкрийте /en/verify/sample-python в окремому тесті та переконайтеся, що в ньому немає C# for QA.\n\nЩо здати. Два тести NUnit з перевірками видимого тексту, без скриншотів як єдиного доказу.",
            "История. Работодатель открывает публичный образец, чтобы понять, какой стек подтверждает сертификат.\n\nСценарий. В гостевом контексте откройте /en/verify/sample-csharp. Проверьте, что URL сохраняет sample-csharp, в заголовке виден Associate, а в списке навыков — C# for QA.\n\nОтрицательный случай. В компетенциях не должно быть точного текста TypeScript for QA. В отдельном тесте откройте /en/verify/sample-python и убедитесь, что в нём нет C# for QA.\n\nЧто сдать. Два теста NUnit с проверками видимого текста и результатом прогона.",
            "Story. A recruiter opens a public sample to see which stack it certifies.\n\nScenario. As a guest, open /en/verify/sample-csharp. Verify the sample-csharp URL, an Associate heading, and the C# for QA skill.\n\nNegative case. The skills must not contain an exact TypeScript for QA label. In a separate test, open /en/verify/sample-python and verify it has no C# for QA label.\n\nDeliverable. Two NUnit tests with visible-text assertions and run output.",
        ],
        method: "ShowsCSharpCertificateSkills",
        setup: 'await Page.GotoAsync("https://itplatform-three.vercel.app/en/verify/sample-csharp");',
        next: "Assert Associate, the C# for QA skill, and the absence of a TypeScript for QA skill.",
    },
    {
        id: "platform-language",
        boardId: 3,
        title: ["Локалізація зразка сертифіката", "Локализация образца сертификата", "Sample certificate localization"],
        brief: [
            "Історія. Локалізація має змінювати ім’я у зразку, зберігаючи обраний стек.\n\nДані. ru → Александр Коваленко (Образец). uk → Олександр Коваленко (Зразок). Обидва маршрути закінчуються на /verify/sample-csharp.\n\nСценарій. Передайте локаль та очікуване ім’я через TestCase. Перевірте локаль у маршруті, ім’я як видимий заголовок і точну мітку C# for QA.\n\nПриймання. Два незалежні випадки. Зміна локалі не підміняє стек.\n\nЩо здати. Файл NUnit з двома TestCase та результат запуску.",
            "История. Локализация меняет имя в образце, сохраняя выбранный стек.\n\nДанные. ru → Александр Коваленко (Образец). uk → Олександр Коваленко (Зразок). Оба маршрута заканчиваются на /verify/sample-csharp.\n\nСценарий. Передайте локаль и ожидаемое имя через TestCase. Проверьте локаль в пути, имя в видимом заголовке и точную метку C# for QA.\n\nПриёмка. Два независимых случая проходят. Смена локали сохраняет стек.\n\nЧто сдать. Файл NUnit с двумя TestCase и результат прогона.",
            "Story. Localization changes the sample recipient name while preserving the chosen stack.\n\nData. ru → Александр Коваленко (Образец). uk → Олександр Коваленко (Зразок). Both paths end in /verify/sample-csharp.\n\nScenario. Pass the locale and expected recipient name through TestCase. Assert the route locale, visible recipient heading, and exact C# for QA skill.\n\nAcceptance. Both independent cases pass and switching the locale preserves the stack.\n\nDeliverable. An NUnit file with both TestCase entries and run output.",
        ],
        method: "ShowsLocalizedCSharpSample",
        setup: 'await Page.GotoAsync("https://itplatform-three.vercel.app/ru/verify/sample-csharp");',
        next: "Assert expectedName and the C# skill for the locale passed to this test.",
    },
    {
        id: "premier-event-details",
        boardId: 4,
        title: ["Відкриття картки події", "Открытие карточки события", "Open the correct event card"],
        brief: [
            "Історія. Гість очікує, що картка відкриє саме ту подію, яку він вибрав.\n\nДані. Візьміть дві видимі картки з розділу Upcoming Events. Зчитайте їхні назви й різні href на /event/ перед відкриттям.\n\nСценарії. Відкрийте першу картку, звірте URL і видиму назву, перевірте Introduction та Event Information. Поверніться на вітрину й повторіть для другої.\n\nПриймання. Дві картки ведуть на різні події. Порівнюйте назви після нормалізації пробілів. Не прив’язуйте тест до конкретної події чи її дати.\n\nЩо здати. Тест, результат запуску й коротку примітку про джерело тестових даних.",
            "История. Карточка должна открывать именно то событие, которое выбрал гость.\n\nДанные. Возьмите две видимые карточки в Upcoming Events. До перехода прочитайте их названия и разные href на /event/.\n\nСценарии. Откройте первую карточку, сверьте URL и видимое название, проверьте Introduction и Event Information. Вернитесь на витрину и повторите для второй.\n\nПриёмка. Карточки ведут на разные события. Сравнивайте названия после нормализации пробелов. Не привязывайте тест к одному событию или дате.\n\nЧто сдать. Тест, результат прогона и короткую заметку об источнике тестовых данных.",
            "Story. An event card must open the event the visitor actually selected.\n\nData. Take two visible Upcoming Events cards. Capture their titles and distinct /event/ hrefs before opening them.\n\nScenarios. Open the first card, verify URL and visible title, and check Introduction and Event Information. Return to the homepage and repeat for the second card.\n\nAcceptance. The cards open distinct events. Normalize whitespace in titles and derive the current event data from the UI.\n\nDeliverable. The test, run output, and a short note on where test data comes from.",
        ],
        method: "OpensSelectedEventDetails",
        setup: 'await Page.GotoAsync("https://www.premieronline.com/");',
        next: "Capture two distinct visible card links and titles, then verify each detail page and return to the catalog.",
    },
    {
        id: "premier-ratings",
        boardId: 4,
        title: ["Переходи між рейтингами та календарем", "Переходы между рейтингами и календарём", "Ratings and calendar navigation"],
        brief: [
            "Історія. Гість має переходити між рейтингами та календарем і повертатися до попереднього розділу.\n\nСценарій. У гостьовому браузері на ширині 1280 px з головної натисніть Ratings, потім Events. Перевірте /event-ratings та Event Ratings, /calendar та Events Calendar. Після цього поверніться назад.\n\nПриймання. Історія повертає до /event-ratings, і заголовок Event Ratings знову видно. Не перевіряйте кількість рейтингів чи порядок записів.\n\nЩо здати. NUnit-тест із перевіркою кожного переходу. Додайте TRX або вивід dotnet test.",
            "История. Гость должен переходить между рейтингами и календарём и возвращаться к предыдущему разделу.\n\nСценарий. В гостевом браузере шириной 1280 px с главной нажмите Ratings, затем Events. Проверьте пары /event-ratings и Event Ratings, /calendar и Events Calendar. После этого вернитесь назад.\n\nПриёмка. История возвращает на /event-ratings, заголовок Event Ratings снова виден. Количество рейтингов и порядок записей не проверяйте.\n\nЧто сдать. NUnit-тест с проверкой каждого перехода. Приложите TRX или вывод dotnet test.",
            "Story. A guest can move between ratings and the calendar and return to the previous section.\n\nScenario. At 1280 px as a guest, click Ratings and Events. Verify /event-ratings with Event Ratings and /calendar with Events Calendar. Then go back.\n\nAcceptance. Browser history returns to /event-ratings and its visible heading. Do not depend on rating counts or ordering.\n\nDeliverable. An NUnit test asserting each navigation stage and TRX or dotnet test output.",
        ],
        method: "NavigatesBetweenRatingsAndCalendar",
        setup: 'await Page.GotoAsync("https://www.premieronline.com/");',
        next: "Assert the path and visible heading after each navigation, including the browser back step.",
    },
    {
        id: "premier-policy",
        boardId: 4,
        title: ["Посилання на політику у футері", "Ссылка на политику в подвале", "Footer privacy policy link"],
        brief: [
            "Історія. Посилання у футері має відкривати правильний документ, а вихідна сторінка лишатись доступною.\n\nСценарії. Зчитайте href Privacy Policy та Terms of Use. Для кожного посилання створіть незалежний TestCase і відкрийте адресу в новій вкладці того самого контексту.\n\nПриймання. Privacy Policy веде саме на /legal/privacy та показує Privacy Policy. Terms of Use веде на /legal/terms-of-service, завантажується без помилки. Головна вкладка лишається на /, і в ній видно Upcoming Events.\n\nЩо здати. Два параметризовані випадки та коротке пояснення, як тест помітить зламаний href.",
            "История. Ссылка в подвале должна открывать правильный документ, а исходная страница оставаться доступной.\n\nСценарии. Прочитайте href Privacy Policy и Terms of Use. Для каждой ссылки создайте независимый TestCase и откройте полученный адрес в новой вкладке того же контекста.\n\nПриёмка. Privacy Policy ведёт на /legal/privacy и показывает Privacy Policy. Terms of Use ведёт на /legal/terms-of-service и загружается без ошибки. Главная вкладка остаётся на /, в ней виден Upcoming Events.\n\nЧто сдать. Два параметризованных случая и короткое пояснение, как тест обнаружит сломанный href.",
            "Story. A footer link should lead to the correct policy and leave the original page available.\n\nScenarios. Read the Privacy Policy and Terms of Use hrefs. Create a TestCase for each and open the observed URL in a new page in the same context.\n\nAcceptance. Privacy Policy points to /legal/privacy and shows Privacy Policy. Terms of Use points to /legal/terms-of-service and loads successfully. The original page stays on / and shows Upcoming Events.\n\nDeliverable. Two parameterized cases and a short explanation of how the test detects a broken href.",
        ],
        method: "OpensPolicyFromTheHomepageLink",
        setup: 'await Page.GotoAsync("https://www.premieronline.com/");',
        next: "Read the link named linkName, resolve the href, and verify expectedPath in a new page.",
    },
    {
        id: "premier-mobile",
        boardId: 4,
        pro: true,
        title: ["Мобільна та десктопна картка", "Мобильная и десктопная карточка", "Mobile and desktop event cards"],
        brief: [
            "Історія. Дизайн картки змінюється між мобільною та десктопною ширинами, але дані події залишаються доступними.\n\nДані. 390×900 і 1280×900. Вибирайте першу видиму картку з назвою та /event/ у кожному прогоні.\n\nСценарій. Встановіть розмір перед навігацією. Зчитайте назву, відкрийте подію, перевірте видиму назву і прокрутіть до Event Information.\n\nПриймання. Обидва TestCase проходять у чистих контекстах. Локатор не бере приховану десктопну копію елемента на мобільному.\n\nЩо здати. Тест і TRX з результатами обох ширин. Якщо знайдете дефект, додайте одну ілюстрацію з розміром viewport.",
            "История. Макет карточки меняется между мобильной и десктопной шириной, но данные события должны оставаться доступны.\n\nДанные. 390×900 и 1280×900. В каждом прогоне выбирайте первую видимую карточку с названием и /event/.\n\nСценарий. Установите размер до навигации. Прочитайте название, откройте событие, проверьте видимый заголовок и прокрутите до Event Information.\n\nПриёмка. Оба TestCase проходят в чистых контекстах. Локатор на телефоне не принимает скрытую десктопную копию элемента за видимый заголовок.\n\nЧто сдать. Тест и TRX с результатами на обеих ширинах. Если найден дефект, приложите иллюстрацию с размером viewport.",
            "Story. The card layout changes between mobile and desktop, while the event information stays accessible.\n\nData. 390×900 and 1280×900. Use the first visible titled card linking to /event/ in each run.\n\nScenario. Set the viewport before navigation. Read the card title, open it, verify the visible title, and scroll to Event Information.\n\nAcceptance. Both TestCase runs pass in clean contexts. The mobile assertion does not accept a hidden desktop copy.\n\nDeliverable. Test and TRX results for both widths. If you find a defect, attach an image with the viewport size.",
        ],
        method: "ShowsEventDetailsAtBothWidths",
        setup: 'await Page.SetViewportSizeAsync(390, 900);\n        await Page.GotoAsync("https://www.premieronline.com/");',
        next: "Open a visible card and verify the matching title and Event Information at the supplied width.",
    },
    {
        id: "premier-regression",
        boardId: 4,
        pro: true,
        title: ["Smoke-набір і звіт TRX", "Smoke-набор и отчёт TRX", "Smoke suite and TRX report"],
        brief: [
            "Історія. Перед релізом команда має швидко зрозуміти, яка публічна сторінка перестала відкриватися.\n\nМатриця. / → Upcoming Events. /calendar → Events Calendar. /event-ratings → Event Ratings.\n\nСценарії. Винесіть базову адресу в одне налаштування. Параметризуйте маршрут та очікуваний заголовок. Кожен випадок відкриває свою сторінку напряму й перевіряє правильний шлях та видимість заголовка.\n\nПриймання. Випадки можуть запускатись окремо. Збережіть два різні TRX-файли від двох послідовних запусків. Імена тестів та звіти мають показати, який маршрут зламався.\n\nЩо здати. Pull request із тестами, командами запуску та двома результатами.",
            "История. Перед релизом команда должна быстро понять, какая публичная страница перестала открываться.\n\nМатрица. / → Upcoming Events. /calendar → Events Calendar. /event-ratings → Event Ratings.\n\nСценарии. Вынесите базовый адрес в одну настройку. Параметризуйте маршрут и заголовок. Каждый случай открывает страницу напрямую и проверяет путь и видимость заголовка.\n\nПриёмка. Случаи запускаются отдельно. Сохраните два разных TRX-файла от двух последовательных прогонов. По имени теста и отчёту должен быть виден сломавшийся маршрут.\n\nЧто сдать. Pull request с тестами, командами запуска и двумя результатами.",
            "Story. Before release, the team needs to identify which public route is broken.\n\nMatrix. / → Upcoming Events. /calendar → Events Calendar. /event-ratings → Event Ratings.\n\nScenarios. Centralize the base URL and parameterize route and expected heading. Open each page directly, assert its path, and check the visible heading.\n\nAcceptance. Cases can run independently. Keep distinct TRX files from two consecutive runs. Test results name the path so a failure can be located quickly.\n\nDeliverable. A PR with tests, run commands, and both reports.",
        ],
        method: "ChecksExpectedPublicPage",
        setup: 'await Page.GotoAsync("https://www.premieronline.com/");',
        next: "Check route and expectedHeading in this case, then produce distinct TRX reports for two runs.",
    },
]

export function getCSharpProjectTitle(exercise: ProjectExercise): Copy {
    const prefix = exercise.pro ? "[C#] PRO: " : "[C#] UI: "
    const [uk, ru, en] = exercise.title
    return [prefix + uk, prefix + ru, prefix + en]
}

const parameterized: Record<string, { cases: string[], parameters: string, setup?: string[] }> = {
    "finmore-amount": {
        cases: ['"", "valueMissing"', '"0", "rangeUnderflow"', '"1", "valid"', '"5000", "valid"', '"5001", "rangeOverflow"', '"1.5", "stepMismatch"'],
        parameters: "string input, string expectedValidity",
    },
    "finmore-table": {
        cases: ["false", "true"],
        parameters: "bool reverseRows",
        setup: [
            'const string first = "<tr><td>TX-1042</td><td>AED 250.00</td></tr>";',
            'const string second = "<tr><td>TX-1043</td><td>AED 50.00</td></tr>";',
            'await Page.SetContentAsync("<table>" + (reverseRows ? second + first : first + second) + "</table>");',
        ],
    },
    "registration-validation": {
        cases: ['false, ""', 'true, "Registration confirmed"'],
        parameters: "bool consent, string expectedStatus",
        setup: [
            `await Page.SetContentAsync("""<form onsubmit="event.preventDefault();document.querySelector('output').textContent='Registration confirmed'"><label><input type="checkbox" required> I agree</label><button>Register</button></form><output role="status"></output>""");`,
        ],
    },
    "platform-language": {
        cases: ['"ru", "Александр Коваленко (Образец)"', '"uk", "Олександр Коваленко (Зразок)"'],
        parameters: "string locale, string expectedName",
        setup: ['await Page.GotoAsync($"https://itplatform-three.vercel.app/{locale}/verify/sample-csharp");'],
    },
    "premier-policy": {
        cases: ['"Privacy Policy", "/legal/privacy"', '"Terms of Use", "/legal/terms-of-service"'],
        parameters: "string linkName, string expectedPath",
    },
    "premier-mobile": {
        cases: ["390", "1280"],
        parameters: "int width",
        setup: ['await Page.SetViewportSizeAsync(width, 900);', 'await Page.GotoAsync("https://www.premieronline.com/");'],
    },
    "premier-regression": {
        cases: ['"/", "Upcoming Events"', '"/calendar", "Events Calendar"', '"/event-ratings", "Event Ratings"'],
        parameters: "string route, string expectedHeading",
        setup: ['const string baseUrl = "https://www.premieronline.com";', "await Page.GotoAsync(baseUrl + route);"],
    },
}

export function getCSharpProjectStarter(exercise: ProjectExercise): string {
    const cases = parameterized[exercise.id]
    return [
        "using System.IO;",
        "using System.Threading.Tasks;",
        "using Microsoft.Playwright;",
        "using Microsoft.Playwright.NUnit;",
        "using NUnit.Framework;",
        "",
        "[TestFixture]",
        "public sealed class ProjectTests : PageTest",
        "{",
        ...(cases ? cases.cases.map(args => "    [TestCase(" + args + ")]") : ["    [Test]"]),
        "    public async Task " + exercise.method + "(" + (cases?.parameters ?? "") + ")",
        "    {",
        ...(cases?.setup ?? [exercise.setup]).map(line => "        " + line),
        "        // TODO 1: " + exercise.next,
        "        // TODO 2: Compare the actual UI state with the acceptance criteria.",
        '        Assert.Inconclusive("Complete the scenario before submission.");',
        "    }",
        "}",
        "",
    ].join("\n")
}
