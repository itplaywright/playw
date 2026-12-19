type LocalizedNote = readonly [uk: string, ru: string, en: string]

const notes: Record<number, LocalizedNote> = {
    530: [
        "Codegen записує дії в браузері й пропонує локатори. Після запису перегляньте сценарій: приберіть випадкові кліки та додайте перевірку результату. Наприклад, для пошуку потрібна перевірка результатів, навіть якщо запис уже містить введення запиту.",
        "Codegen записывает действия в браузере и предлагает локаторы. После записи уберите случайные клики и добавьте проверку результата. Например, для поиска нужно проверить выдачу, даже если запись уже содержит ввод запроса.",
        "Codegen records browser actions and suggests locators. Remove incidental clicks and add an assertion for the outcome. A recorded search that types a query still needs a check that the displayed results match it.",
    ],
    532: [
        "Playwright може виконувати різні файли паралельно. Паралельні перевірки не повинні створювати записи з однаковими ідентифікаторами або покладатися на спільну сесію. Якщо тест падає лише при кількох workers, перевірте, чи сценарії змінюють ті самі дані.",
        "Playwright может выполнять разные файлы параллельно. Параллельные проверки не должны создавать записи с одинаковыми идентификаторами или полагаться на общую сессию. Если тест падает только с несколькими workers, проверьте, меняют ли сценарии одни и те же данные.",
        "Playwright can run different test files in parallel. Concurrent tests should avoid shared mutable data and sessions. If a test fails only with multiple workers, check whether independent scenarios create, update, or remove the same records.",
    ],
    533: [
        "Мобільний профіль відтворює налаштування браузера, зокрема розмір viewport і сенсорне введення. Спочатку сформулюйте очікувану поведінку. Наприклад, згорнуте меню має відкриватися, а кнопка оформлення — залишатися доступною. Для особливостей фізичного пристрою потрібна окрема перевірка.",
        "Мобильный профиль воспроизводит настройки браузера, включая размер viewport и сенсорный ввод. Сначала определите ожидаемое поведение. Например, свёрнутое меню должно открываться, а кнопка оформления — оставаться доступной. Особенности физического устройства проверяют отдельно.",
        "A mobile profile emulates browser settings such as viewport size and touch input. Decide what behavior matters first. For example, the collapsed menu should open and checkout should remain reachable. Device-specific hardware behavior needs separate coverage.",
    ],
    535: [
        "Трейс показує дії тесту, знімки DOM і мережеві запити. Почніть із кроку, де впала перевірка, і порівняйте стан до та після нього. Якщо кнопка так і не стала доступною, трейс допоможе відрізнити невдалий запит від неправильного локатора.",
        "Трейс показывает действия теста, снимки DOM и сетевые запросы. Начните с упавшей проверки и сравните состояние до и после неё. Если кнопка так и не стала доступной, трейс поможет отличить сбой запроса от неверного локатора.",
        "A trace records test actions, DOM snapshots, and network activity. Start at the failing assertion and compare the state before and after the preceding action. An unavailable button can point to a failed request or a locator that selects the wrong element.",
    ],
    537: [
        "Запуск тестів у CI дає однакову перевірку для кожної зміни. Важливо зберігати звіт навіть після падіння, щоб автор міг зрозуміти причину. Почніть із короткого smoke-набору для pull request, а довгі сценарії запускайте за окремим розкладом, якщо це потрібно команді.",
        "Запуск тестов в CI даёт одинаковую проверку для каждого изменения. Сохраняйте отчёт даже после падения, чтобы автор мог разобраться в причине. Начните с короткого smoke-набора для pull request, а долгие сценарии при необходимости запускайте отдельно по расписанию.",
        "CI gives each change the same test gate. Preserve artifacts when a job fails so the author can diagnose it. A short pull request smoke suite provides fast feedback, while a scheduled run can carry slower scenarios when the team needs broader coverage.",
    ],
    892: [
        "У GitHub Actions джобу зазвичай поділяють на отримання коду, встановлення залежностей, запуск тестів і публікацію звіту. Локальний успіх не гарантує, що браузери доступні на чистому агенті. Перевірте, що workflow завершується помилкою при падінні тесту та зберігає артефакт для розбору.",
        "В GitHub Actions задачу обычно делят на получение кода, установку зависимостей, запуск тестов и публикацию отчёта. Локальный успех не гарантирует наличия браузеров на чистом агенте. Проверьте, что workflow завершается ошибкой при падении теста и сохраняет артефакт для разбора.",
        "A GitHub Actions job generally checks out code, installs dependencies, runs tests, and publishes a report. A fresh agent may lack browsers that are available locally. Verify that a failed test fails the job and still leaves an artifact reviewers can inspect.",
    ],
    893: [
        "Контейнер задає версії ОС і бібліотек браузера, щоб запуск був відтворюваним. Узгодьте версію пакета Playwright із версією образу. Якщо браузер запускається локально, але не в контейнері, перевірте відповідність версій і наявність потрібних браузерних файлів.",
        "Контейнер задаёт версии ОС и библиотек браузера для воспроизводимого запуска. Согласуйте версию пакета Playwright с версией образа. Если браузер запускается локально, но не в контейнере, проверьте версии и наличие нужных браузерных файлов.",
        "A container pins the operating system and browser dependencies for repeatable runs. Align the Playwright package and image versions. If a browser works locally but fails to start in the container, verify version compatibility and the expected browser binaries.",
    ],
    894: [
        "Змінні середовища задають параметри запуску, як-от адресу тестового стенду. Перевіряйте обов’язкові значення перед стартом і показуйте назву відсутньої змінної. Секрети тестового середовища зберігайте в CI й не виводьте їх у логи, звіти чи вкладення.",
        "Переменные окружения задают параметры запуска, например адрес тестового стенда. Проверяйте обязательные значения заранее и сообщайте имя отсутствующей переменной. Секреты тестовой среды храните в CI и не выводите в логи, отчёты или вложения.",
        "Environment variables supply run settings such as the test environment URL. Check required variables before launching and report the missing variable by name. Store test environment secrets in CI and keep their values out of logs, reports, and attachments.",
    ],
    895: [
        "Шарди ділять один набір тестів між окремими джобами, тоді як workers виконують роботу всередині джоби. Наприклад, три шарди запускають різні частини одного набору. Перевірте, що всі частини завершилися і звіти зібрані разом, перш ніж оцінювати результат.",
        "Шарды делят один набор тестов между отдельными заданиями CI, а workers выполняют работу внутри задания. Например, три шарда запускают разные части набора. Прежде чем оценить результат, убедитесь, что все части завершились и их отчёты собраны вместе.",
        "Shards distribute one suite across jobs, while workers run tests within a job. For example, three shards each execute a different part of the suite. Check that every shard ran and that all reports were collected before drawing a conclusion about the build.",
    ],
    896: [
        "Компонентний тест монтує елемент із керованими властивостями та перевіряє його поведінку. Наприклад, кнопка з параметром disabled має залишатися неактивною. Повний сценарій оформлення замовлення потребує окремого E2E-тесту, бо залежить від навігації, стану застосунку та сервера.",
        "Компонентный тест монтирует элемент с контролируемыми свойствами и проверяет его поведение. Например, кнопка с параметром disabled должна быть неактивной. Полный сценарий оформления заказа требует отдельного E2E-теста, поскольку зависит от навигации, состояния приложения и сервера.",
        "A component test mounts a component with controlled props and checks its behavior. For example, a button with disabled set should remain disabled. A complete checkout journey needs separate end-to-end coverage because it relies on navigation, application state, and the server.",
    ],
    897: [
        "UI-тест перевіряє правильність сценарію в браузері. Навантажувальна перевірка вимірює час відповіді й частку помилок за обраного профілю навантаження. Визначте поріг прийнятності та використовуйте узгоджене тестове середовище. Падіння порога розбирайте разом із метриками сервера.",
        "UI-тест проверяет правильность сценария в браузере. Нагрузочная проверка измеряет время ответа и долю ошибок при выбранном профиле нагрузки. Определите допустимый порог и используйте согласованную тестовую среду. Нарушение порога разбирайте вместе с серверными метриками.",
        "A UI test checks browser behavior. A load test observes response times and error rates under a defined workload. Set a measurable threshold and use the agreed test environment. Investigate a missed threshold together with the server metrics instead of relying on a single timing value.",
    ],
    898: [
        "У звіті важливо бачити, який крок упав і як відтворити проблему. Називайте кроки за дією користувача, наприклад «Застосувати промокод», і прикріплюйте доречний артефакт. Історію порівнюйте для однакових середовищ, щоб зміна конфігурації не маскувала регресію.",
        "В отчёте важно видеть, какой шаг упал и как воспроизвести проблему. Называйте шаги по действию пользователя, например «Применить промокод», и прикладывайте подходящий артефакт. Сравнивайте историю одинаковых сред, чтобы изменение конфигурации не скрывало регрессию.",
        "A report should identify the failed step and provide evidence to reproduce it. Name steps for user actions, such as Apply a promo code, and attach relevant evidence. Compare history for equivalent environments so configuration changes do not obscure regressions.",
    ],
    899: [
        "Типізовані fixtures оголошують дані, які тест отримає від раннера. Наприклад, фікстура кошика може повертати об’єкт із методами для додавання товару та читання підсумку. Тип має відображати цей контракт. Підготовка й очищення тестових даних залишаються частиною життєвого циклу фікстури.",
        "Типизированные fixtures объявляют данные, которые тест получает от раннера. Например, фикстура корзины может возвращать объект с методами добавления товара и чтения суммы. Тип отражает этот контракт. Подготовка и очистка данных остаются частью жизненного цикла фикстуры.",
        "Typed fixtures declare what a test receives from the runner. A cart fixture might expose methods to add an item and read the total. Its type describes that contract. Preparing and cleaning up the underlying test data remain part of the fixture lifecycle.",
    ],
    900: [
        "AI може запропонувати кроки сценарію або локатори на основі видимої сторінки. Перевірте кожне припущення за вимогами та фактичним UI. Наприклад, назва кнопки може змінюватися за локаллю. Критерій якості — відтворюваний тест із перевіркою результату.",
        "AI может предложить шаги сценария или локаторы на основе видимой страницы. Сверьте каждое предположение с требованиями и фактическим UI. Например, имя кнопки может зависеть от языка. Критерий качества — воспроизводимый тест с проверкой результата.",
        "AI can suggest steps or locators based on a visible page. Check each suggestion against the product requirement and actual UI. A button name may depend on locale, for example. A reproducible test with a meaningful assertion is the deliverable.",
    ],
    901: [
        "У фінальній вправі зв’яжіть дії та перевірки в один сценарій. Спочатку визначте, з якої сторінки починає користувач і як виглядає успішне завершення. Якщо посилання відкрило сторонній матеріал, самого кліку недостатньо. Перевірте і адресу призначення, і видимий заголовок, щоб падіння пояснювало проблему.",
        "В финальной задаче объедините действия и проверки в один сценарий. Сначала определите начальную страницу и признаки успешного завершения. Если ссылка открыла другой материал, самого клика недостаточно. Проверьте адрес назначения и видимый заголовок, чтобы падение объясняло проблему.",
        "Put the actions and assertions together into one final journey. Identify the user’s starting page and the evidence of success. A successful click can still open the wrong article. Check both the destination and its visible heading so a failure identifies what went wrong.",
    ],
    1056: [
        "Стрілкова функція перетворює вхідний рядок на селектор. У тілі з фігурними дужками потрібен явний return. У шаблонному рядку вираз у ${…} обчислюється під час виклику. Наприклад, окрема функція для позначки браузера могла б перетворити chromium на browser:chromium. Перевірте свій формат на двох різних іменах, щоб виявити випадково зашите значення.",
        "Стрелочная функция преобразует входную строку в селектор. В теле с фигурными скобками нужен явный return. В шаблонной строке выражение в ${…} вычисляется при вызове. Например, отдельная функция для метки браузера могла бы преобразовать chromium в browser:chromium. Проверьте свой формат на двух разных именах, чтобы заметить случайно зашитое значение.",
        "An arrow function transforms its input into a selector. A block body needs an explicit return. Template interpolation evaluates expressions inside ${…} at call time. For example, a separate function could turn chromium into browser:chromium. Test your format with two different names to catch accidental hardcoding.",
    ],
    1057: [
        "Оператор ?. зупиняє читання, якщо значення ліворуч дорівнює null або undefined. Оператор ?? бере запасне значення саме в цих двох випадках. На відміну від ||, він зберігає порожній рядок і нуль, якщо це допустимі значення. Під час самоперевірки розгляньте три випадки: відповіді немає, вкладеного об’єкта немає, статус задано.",
        "Оператор ?. прекращает чтение, если слева null или undefined. Оператор ?? подставляет запасное значение именно в этих двух случаях. В отличие от ||, он сохраняет пустую строку и ноль, если это допустимые значения. При самопроверке разберите три случая: отсутствует ответ, отсутствует вложенный объект, статус задан.",
        "Optional chaining stops reading when the value on its left is null or undefined. Nullish coalescing supplies a fallback in those two cases. Unlike logical OR, it preserves a valid empty string or zero. Check three inputs: a missing response, a missing nested object, and a response containing an explicit status.",
    ],
    1058: [
        "JSON.parse читає значення з тексту й кидає помилку для синтаксично пошкодженого JSON. Обробляйте помилку в межах операції читання, щоб наступні кроки тесту могли явно відреагувати на відсутність даних. Для самоперевірки порівняйте валідний JSON-об’єкт і рядок із пропущеною закривальною дужкою. Коректний JSON може містити також масив, число чи null, тому синтаксична перевірка не підтверджує форму даних.",
        "JSON.parse читает значение из текста и выбрасывает ошибку при синтаксически повреждённом JSON. Обрабатывайте ошибку рядом с операцией чтения, чтобы следующие шаги теста могли явно отреагировать на отсутствие данных. Для самопроверки сравните валидный JSON-объект и строку без закрывающей скобки. Валидный JSON также может содержать массив, число или null, поэтому синтаксическая проверка не подтверждает форму данных.",
        "JSON.parse reads a value from text and throws on malformed JSON. Handle the error close to parsing so later test steps can explicitly deal with missing data. Compare a valid JSON object with text missing a closing brace. Valid JSON may also represent an array, number, or null, so parsing success alone says nothing about the structure.",
    ],
    1059: [
        "Іменований export робить оголошення доступним іншому файлу за його іменем. Інтерфейс описує форму значення під час перевірки типів і зникає після компіляції. Константа існує і під час запуску. Наприклад, тип налаштувань звіту може вимагати булеве поле, а константа міститиме його значення. Перевірте, що імена експортів збігаються з умовою.",
        "Именованный export делает объявление доступным в другом файле по его имени. Интерфейс описывает форму значения при проверке типов и исчезает после компиляции. Константа существует и во время исполнения. Например, тип настроек отчёта может требовать логическое поле, а константа задаёт его значение. Проверьте совпадение имён экспортов с условием.",
        "A named export makes a declaration available to another file under its name. An interface specifies the shape during type checking and is erased at compilation. A constant still exists at runtime. A report settings interface could require a boolean field, while an exported constant supplies its value. Check both exported names against the task.",
    ],
    108: [
        "Зміна viewport впливає на умови CSS і розміри елементів. Профіль пристрою додатково може задавати сенсорне введення та user agent. Перевіряйте видиму поведінку: наприклад, чи меню згортається на вузькому екрані і чи його можна відкрити. Для порівняння запускайте один сценарій окремо для широкого й вузького екрана.",
        "Изменение viewport влияет на CSS и размеры элементов. Профиль устройства дополнительно может задавать сенсорный ввод и user agent. Проверяйте наблюдаемое поведение: например, сворачивается ли меню на узком экране и можно ли его открыть. Запускайте один сценарий отдельно на широком и узком экранах.",
        "Viewport changes affect CSS breakpoints and layout. A device profile may also configure touch input and the user agent. Assert user-visible behavior, such as whether the navigation collapses and opens on a narrow screen. Compare the same journey in separate wide and narrow configurations.",
    ],
    109: [
        "Існування елемента в DOM і його видимість — різні умови. Прихований банер може знайтися за локатором, але користувач його ще не бачить. toBeVisible повторює перевірку доки стан не зміниться або не спливе таймаут. Перевіряйте саме той елемент, який має з’явитися після дії.",
        "Наличие элемента в DOM и его видимость — разные условия. Скрытый баннер может найтись по локатору, хотя пользователь его ещё не видит. toBeVisible повторяет проверку до изменения состояния или истечения таймаута. Проверяйте конкретный элемент, который должен появиться после действия.",
        "An element may exist in the DOM while remaining hidden to the user. toBeVisible retries until the element becomes visible or the assertion times out. For example, locate the success banner that appears after a save, rather than asserting a container that was visible before the action.",
    ],
    110: [
        "toHaveText звіряє весь текст локатора й повторює перевірку, якщо інтерфейс оновлюється асинхронно. Наприклад, точна перевірка «Оплачено» виявить небажаний текст «Частково оплачено». Якщо продукт дозволяє додатковий текст, використайте іншу перевірку відповідно до вимог. Локатор має вказувати на статус потрібного запису.",
        "toHaveText сравнивает весь текст локатора и повторяет проверку при асинхронном обновлении интерфейса. Например, точная проверка «Оплачено» обнаружит нежелательный текст «Частично оплачено». Если требования допускают дополнительный текст, подберите соответствующую проверку. Локатор должен указывать на статус нужной записи.",
        "toHaveText checks the full locator text and retries during asynchronous updates. An exact assertion for Paid catches the wrong status Partially paid. Use a more flexible assertion only when the requirement allows additional text. Scope the locator to the status of the relevant record.",
    ],
    111: [
        "Перезавантаження заново створює документ за тією самою адресою. Стан лише в пам’яті сторінки може зникнути, а збережені дані мають відновитися відповідно до вимог. Наприклад, перевірте видиму назву після зміни й ще раз після reload. Одна перевірка після reload без початкової умови не покаже, чи стан змінився.",
        "Перезагрузка заново создаёт документ по тому же адресу. Состояние только в памяти страницы может исчезнуть, а сохранённые данные должны восстановиться согласно требованиям. Например, проверьте видимое имя после изменения и ещё раз после reload. Одна проверка после reload без исходной точки не показывает, менялось ли состояние.",
        "Reload creates a fresh document at the current URL. In-memory page state may disappear, while persisted data should be restored when the requirement calls for it. Assert a visible value after changing it, then check it again after reload. The first assertion establishes what state should survive.",
    ],
    198: [
        "skip вимикає перевірку за визначеної умови, а fixme позначає тест, який ще потрібно виправити. Зазначте причину, щоб у звіті було зрозуміло, чому сценарій не запускався. Приклад доречної умови — функція існує лише в конкретному браузері. Перевірте у звіті, що решта сценаріїв справді виконалася.",
        "skip отключает проверку при заданном условии, а fixme помечает тест, который ещё нужно исправить. Укажите причину, чтобы в отчёте было понятно, почему сценарий не запускался. Уместное условие — функция доступна лишь в определённом браузере. Проверьте в отчёте, что остальные сценарии действительно выполнились.",
        "Use skip for a deliberate exclusion under a known condition and fixme for a test that needs repair. Include the reason so the report explains the result. A browser-specific feature is a valid reason for a conditional exclusion. Verify that the remaining scenarios still execute.",
    ],
    199: [
        "test.describe групує перевірки, які мають спільний контекст, наприклад пошук або оформлення замовлення. Хук усередині групи готує лише її сценарії. Надавайте групі назву за функцією продукту, а кожному тесту — за очікуваною поведінкою. Тести в групі мають працювати окремо, тому не передавайте між ними стан через порядок запуску.",
        "test.describe группирует проверки с общим контекстом, например поиск или оформление заказа. Хук внутри группы готовит только её сценарии. Называйте группу по функции продукта, а тест — по ожидаемому поведению. Тесты группы должны работать отдельно, поэтому не передавайте между ними состояние через порядок запуска.",
        "test.describe groups tests with a common context, such as search or checkout. A hook inside the group prepares that group’s tests. Name the group for the product feature and each test for its expected behavior. Tests should work independently of their execution order.",
    ],
    200: [
        "М’яка перевірка записує помилку, але дає тесту зібрати решту незалежних результатів. Наприклад, можна повідомити одразу про неправильний заголовок і відсутній значок. Для критичної передумови використайте звичайний асерт, якщо подальші кроки без неї втрачають сенс. Перевірте, що підсумковий статус тесту фіксує м’яке падіння.",
        "Мягкая проверка записывает ошибку, но даёт тесту собрать остальные независимые результаты. Например, можно сообщить сразу о неправильном заголовке и отсутствующей иконке. Для критической предпосылки используйте обычный ассерт, если дальнейшие шаги без неё бессмысленны. Убедитесь, что итоговый статус теста отражает мягкое падение.",
        "A soft assertion records a failure while allowing other independent checks to run. This can report both a bad title and a missing icon in one run. Keep hard assertions for prerequisites that make later steps meaningful. The final result still needs to report a failure when a soft assertion fails.",
    ],
}

const headings = ["Практичне пояснення", "Практическое пояснение", "Practical explanation"]

const reviewExamples: Record<number, LocalizedNote> = {
    110: [
        "Перед запуском спрогнозуйте результат для «Оплачено» та «Частково оплачено». Якщо тест приймає обидва варіанти, перевірка не відповідає вимозі про точний текст.",
        "Перед запуском спрогнозируйте результат для «Оплачено» и «Частично оплачено». Если тест принимает оба варианта, проверка не соответствует требованию о точном тексте. Сначала убедитесь, что локатор находит статус нужной строки.",
        "Predict the result for Paid and Partially paid. If both pass, the test does not enforce the exact-text requirement. First confirm the locator points to the intended row.",
    ],
    199: ["Окремий запуск одного тесту виявляє залежність від попереднього сценарію.", "Запустите один тест отдельно. Если он проходит только в группе, проверьте, не создаёт ли нужные данные предыдущий сценарий.", "Run one test on its own. If it only passes in the group, check whether a preceding scenario supplies its data."],
    892: ["У звіті перевірте, що видно назву тесту, помилку й крок, який упав.", "В отчёте должны быть видны имя теста, сообщение об ошибке и упавший шаг. Без этого команде придётся воспроизводить весь запуск.", "The report should show the test name, error, and failed step so reviewers can diagnose it without rerunning the entire suite."],
    893: ["Запустіть той самий сценарій у чистому контейнері, щоб виявити приховану залежність від локальних файлів.", "Запустите тот же сценарий в чистом контейнере, чтобы найти скрытые зависимости от локальных файлов, настроек браузера или пакетов, установленных только на вашем компьютере.", "Run the scenario in a clean container to catch hidden dependencies on local files, browser settings, or packages installed only on your machine."],
    894: ["Якщо адресу стенду пропущено, поясніть це одразу під час старту, поки тест не надіслав запит у невідоме середовище.", "Если адрес стенда отсутствует, завершите проверку конфигурации до первого запроса. Даже удобный URL по умолчанию может случайно направить тест не туда.", "If the test environment URL is missing, fail configuration validation before sending a request. Even a convenient default URL can direct a test to the wrong environment."],
    895: ["Якщо другий шард упав, зелений результат першого не означає, що весь набір пройшов. У звіті мають бути результати обох.", "Если второй шард упал, зелёный результат первого ничего не говорит о всём наборе. Убедитесь, что отчёт включает все части и показывает общий результат.", "If the second shard fails, a green first shard does not establish suite health. Check that the report includes every shard and shows the combined outcome."],
    896: ["Перевірка кнопки може передати обробник і впевнитися, що він викликається після натискання. Результат запису на сервері слід перевірити окремим сценарієм.", "Проверка кнопки может передать обработчик и убедиться в его вызове после нажатия. Успешное сохранение на сервере требует отдельного сценария, потому что простой вызов обработчика его не доказывает.", "A button test can supply a callback and verify that a click calls it. Successful server persistence needs a separate scenario because calling the callback alone does not prove the data was saved."],
    897: ["Наприклад, якщо середнє значення стабільне, а p95 зростає, частина користувачів усе одно могла отримувати повільні відповіді.", "Например, если среднее время стабильно, а p95 вырос, часть пользователей всё равно могла получать медленные ответы. Поэтому оценивайте не только среднее значение.", "If the average stays steady while p95 rises, some users may still be seeing slower responses. Evaluate the distribution as well as the mean."],
    898: ["Якщо тест упав на оформленні замовлення, скриншот саме цього кроку корисніший за скриншот головної сторінки, відкритої до початку перевірки.", "Если тест упал на оформлении заказа, скриншот этого шага полезнее изображения главной страницы. Сверьте время ошибки и вложения, чтобы убедиться, что они описывают одно состояние приложения.", "If a test fails at checkout, a screenshot of that step is more useful than a homepage screenshot. Check that its timestamp matches the failure so the evidence describes the same application state."],
    899: ["Два тести з фікстурою кошика мають отримувати незалежний стан. Додавання товару в одному тесті не повинно змінювати початкові дані іншого.", "Два теста с фикстурой корзины должны получать независимое состояние. Добавление товара в одном тесте не должно менять начальные данные другого. Проверьте это отдельным запуском тестов.", "Two tests using the cart fixture should get independent state. An item added by one test should not appear in the other test’s starting data. Verify this by running each test independently."],
    900: ["Після генерації тесту навмисно змініть очікуваний текст і переконайтеся, що перевірка падає.", "После генерации теста намеренно измените ожидаемый текст и убедитесь, что проверка падает. Это покажет, что в тесте есть работающий ассерт, а не только последовательность действий.", "After generating a test, deliberately change the expected text and confirm the assertion fails. That checks whether the test really verifies an outcome."],
    1059: ["Перевірте імпорт обох імен у другому файлі.", "Для самопроверки попробуйте импортировать оба имени из другого файла и сравните назначение типа и значения.", "For a self-check, import both names from a second file and distinguish type usage from value usage."],
}

export function enrichTypescriptTheory(taskId: number, locale: string, description: string) {
    const note = notes[taskId]
    if (!note) return description
    const index = locale === "ru" ? 1 : locale === "en" ? 2 : 0
    return [description.trimEnd(), "### " + headings[index], note[index], reviewExamples[taskId]?.[index]]
        .filter(Boolean).join("\n\n")
}
