import type { CourseLanguage } from "@/db/schema"

export function lessonsFor(locale: string, language: CourseLanguage) {
    const t = (uk: string, ru: string, en: string) => locale === "uk" ? uk : locale === "ru" ? ru : en
    const locator = {
        typescript: "page.getByRole('button', { name: 'Save' })",
        python: 'page.get_by_role("button", name="Save")',
        csharp: 'Page.GetByRole(AriaRole.Button, new() { Name = "Save" })',
    }[language]
    return [
        {
            title: t("Структура промпту", "Структура промпта", "Anatomy of a prompt"),
            tip: t("«Напиши тест» залишає результат на розсуд моделі. Назвіть початковий стан, дію та видиму ознаку успіху. Додайте формат відповіді.", "«Напиши тест» оставляет результат на усмотрение модели. Укажите начальное состояние, действие и видимый признак успеха. Задайте формат ответа.", "“Write a test” leaves success undefined. Specify the starting state, action, visible outcome and response format."),
            context: t("Гість відкрив /login. Поля Email і Password порожні.", "Гость открыл /login. Поля Email и Password пусты.", "A guest opens /login with empty Email and Password fields."),
            task: t("Напиши тест натискання Sign in. Перевір повідомлення Email required і те, що шлях залишився /login.", "Напиши тест нажатия Sign in. Проверь сообщение Email required и то, что путь остался /login.", "Write a test that clicks Sign in. Assert that Email required appears and the path stays /login."),
            format: t("Дай один блок коду й поясни обидві перевірки.", "Дай один блок кода и объясни обе проверки.", "Return one code block and explain both assertions."),
            practice: t("Адаптуйте запит для порожнього пароля за наявності email.", "Адаптируйте запрос для пустого пароля при заполненном email.", "Adapt the request to a missing password with a valid email."),
        },
        {
            title: t("Граничні значення", "Граничные значения", "Boundary cases"),
            tip: t("Попросіть окрему перевірку для кожної межі та сусідніх значень. Замініть реальні дані прикладами й видаліть з логів токени та cookies.", "Запросите отдельную проверку для каждой границы и соседних значений. Замените реальные данные примерами и удалите из логов токены и cookies.", "Ask for each boundary and its neighbours. Use fictional data and remove tokens and cookies from logs."),
            context: t("Кошик приймає від 1 до 10 одиниць включно. Інші значення блокують оплату.", "Корзина принимает от 1 до 10 единиц включительно. Другие значения блокируют оплату.", "The cart accepts 1 to 10 items inclusive. Other values disable checkout."),
            task: t("Створи параметризовані тести для 0, 1, 2, 9, 10, 11. Перевір стан кнопки Checkout.", "Создай параметризованные тесты для 0, 1, 2, 9, 10, 11. Проверь состояние кнопки Checkout.", "Generate parameterized tests for 0, 1, 2, 9, 10, 11. Assert whether Checkout is enabled."),
            format: t("Спочатку покажи таблицю значень і результатів, потім код.", "Сначала покажи таблицу значений и результатов, затем код.", "Show an input and outcome table followed by code."),
            practice: t("Змініть ліміт на 3–20 і підберіть шість значень.", "Измените лимит на 3–20 и подберите шесть значений.", "Change the range to 3–20 and choose six values."),
        },
        {
            title: t("Локатори Playwright", "Локаторы Playwright", "Playwright locators"),
            tip: t("Дайте моделі мінімальний фрагмент розмітки. Якщо є дві однакові кнопки, уточніть контейнер. Вибір першої кнопки приховує неоднозначність.", "Дайте модели минимальный фрагмент разметки. Если есть две одинаковые кнопки, уточните контейнер. Выбор первой кнопки скрывает неоднозначность.", "Supply minimal markup. When two buttons match, identify their container. Picking the first hides ambiguity."),
            context: t("Кнопка Save є на сторінці й у діалозі Profile.", "Кнопка Save есть на странице и в диалоге Profile.", "Save appears on the page and in the Profile dialog.") + " " + locator,
            task: t("Обмеж пошук діалогом за роллю та назвою. Натисни Save і перевір закриття діалогу.", "Ограничь поиск диалогом по роли и имени. Нажми Save и проверь закрытие диалога.", "Scope the locator to the dialog by role and name. Click Save and verify the dialog closes."),
            format: t("Покажи заміну без індексів і поясни вибір.", "Покажи замену без индексов и объясни выбор.", "Show a replacement without indices and explain the choice."),
            practice: t("Складіть запит для кнопки Delete у рядку Invoice 42.", "Составьте запрос для кнопки Delete в строке Invoice 42.", "Target Delete in the Invoice 42 row."),
        },
        {
            title: t("Нестабільні тести", "Нестабильные тесты", "Flaky tests"),
            tip: t("Відокремте спостереження від гіпотез. Попросіть доказ для кожної причини, перш ніж змінювати таймаут.", "Отделите наблюдения от гипотез. Запросите доказательство для каждой причины, прежде чем менять таймаут.", "Separate observations from hypotheses. Ask what would confirm each cause before changing timeouts."),
            context: t("У CI повідомлення Saved іноді не з’являється за 5 с. Локально тест проходить.", "В CI сообщение Saved иногда не появляется за 5 с. Локально тест проходит.", "In CI, Saved sometimes fails to appear within 5 s. The test passes locally."),
            task: t("Запропонуй дві гіпотези й поясни, які події в trace їх підтвердять. Уникай фіксованих пауз.", "Предложи две гипотезы и объясни, какие события в trace их подтвердят. Избегай фиксированных пауз.", "Give two hypotheses and the trace events that could confirm each. Avoid fixed sleeps."),
            format: t("Для кожної причини дай перевірку та можливе виправлення.", "Для каждой причины дай проверку и возможное исправление.", "For each cause give a diagnostic check and a possible fix."),
            practice: t("Додайте факт, що запит збереження повернув 500. Перегляньте гіпотези.", "Добавьте факт, что запрос сохранения вернул 500. Пересмотрите гипотезы.", "Add a 500 response from the save request and revisit the hypotheses."),
        },
        {
            title: t("Перевірка API", "Проверка API", "API assertions"),
            tip: t("Передайте контракт відповіді. Уточніть, які поля обов’язкові та які значення змінюються з кожним запуском.", "Передайте контракт ответа. Уточните, какие поля обязательны и какие значения меняются при каждом запуске.", "Provide the response contract. Distinguish required fields from values that change on each run."),
            context: 'GET /items/7 → 200 {"id":7,"name":"Tea","updatedAt":"2026-01-02T10:00:00Z"}',
            task: t("Перевір статус, id і назву. Для updatedAt перевір формат дати без прив’язки до прикладу.", "Проверь статус, id и название. Для updatedAt проверь формат даты без привязки к примеру.", "Assert status, id and name. Validate the timestamp format without hardcoding the sample date."),
            format: t("Дай тест і явно познач припущення щодо контракту.", "Дай тест и явно обозначь допущения о контракте.", "Give the test and list any contract assumptions."),
            practice: t("Додайте сценарій 404 для відсутнього товару.", "Добавьте сценарий 404 для отсутствующего товара.", "Add a 404 scenario for a missing item."),
        },
        {
            title: t("Рев’ю відповіді AI", "Ревью ответа AI", "Reviewing AI output"),
            tip: t("Перевірте методи у документації вашої версії. Запустіть тест на контрольованих даних і навмисно змініть очікуваний результат. Тест має впасти.", "Сверьте методы с документацией вашей версии. Запустите тест на контролируемых данных и намеренно измените ожидаемый результат. Тест должен упасть.", "Verify methods against your installed version. Run with controlled data, then deliberately change the expected outcome. The test should fail."),
            context: t("Згенерований тест завершується натисканням Save без перевірки даних.", "Сгенерированный тест завершается нажатием Save без проверки данных.", "The generated test ends with a Save click and no data assertion.") + " " + locator,
            task: t("Додай перевірку, що ім’я Alex збереглося після перезавантаження. Запитай про відсутні локатори.", "Добавь проверку, что имя Alex сохранилось после перезагрузки. Спроси о недостающих локаторах.", "Check that the name Alex persists after reload. Ask for any missing locators."),
            format: t("Покажи мінімальну зміну й спосіб перевірити, що тест ловить помилку.", "Покажи минимальное изменение и способ проверить, что тест ловит ошибку.", "Show a minimal change and a way to verify the test catches a regression."),
            practice: t("Додайте умову, що після Cancel старе ім’я зберігається.", "Добавьте условие, что после Cancel старое имя сохраняется.", "Add a condition that Cancel preserves the old name."),
        },
    ]
}
