import type { Localized } from "./lesson"
import { originalCurriculum, theoryCurriculum } from "./theory"

function local(value: string): Localized {
    const [en, ru, uk] = value.split("|")
    if (!en || !ru || !uk || value.split("|").length !== 3) throw new Error("Incomplete Python practice translation: " + value)
    return [uk, ru, en]
}

const format = {
    steps: local("Implementation steps|Шаги реализации|Кроки реалізації"),
    examples: local("Inputs and expected results|Входные данные и ожидаемый результат|Вхідні дані й очікуваний результат"),
    followUp: local("Extra practice (outside the automated check)|Дополнительная практика (вне автопроверки)|Додаткова практика (поза автоперевіркою)"),
    contract: local("Keep the supplied signature. Implement the requested return value, assertion or side effect according to the task.|Сохраните сигнатуру из редактора. Реализуйте нужный результат, проверку или действие согласно условию.|Збережіть сигнатуру з редактора. Реалізуйте потрібний результат, перевірку чи дію відповідно до умови."),
    interaction: local("Use the page or context supplied to the function. Perform the requested action or assertion in that scope.|Используйте переданную страницу или контекст. Выполните действие или проверку в этой области.|Використайте передану сторінку чи контекст. Виконайте дію або перевірку в цій області."),
}

const reviewByLevel = [
    local("Test a normal input and an edge case such as an empty value, zero or a missing key when the contract allows it.|Проверьте обычные данные и подходящий крайний случай: пустое значение, ноль или отсутствующий ключ.|Перевірте звичайні дані й доречний крайовий випадок: порожнє значення, нуль або відсутній ключ."),
    local("Check the exact value, URL or control state the task asks for. Use a nearby element with different data to confirm the locator is precise.|Проверьте точное значение, URL или состояние, которое требует задача. Для проверки локатора добавьте похожий элемент с другими данными.|Перевірте точне значення, URL чи стан, якого вимагає задача. Для перевірки локатора додайте схожий елемент з іншими даними."),
    local("Run the helper on two cases and verify that the first case does not alter the data, objects or browser state used by the second.|Запустите помощник на двух случаях и проверьте, что первый не изменяет данные, объекты или состояние браузера для второго.|Запустіть помічник на двох випадках і перевірте, що перший не змінює дані, об’єкти чи стан браузера для другого."),
    local("Check the returned body, status or artifact against the fixture. Include a case where the expected response or state differs.|Сверьте тело, статус или артефакт с фикстурой. Возьмите второй случай с другим ответом или состоянием.|Звірте тіло, статус чи артефакт із фікстурою. Візьміть другий випадок з іншою відповіддю чи станом."),
    local("Check with several different cases and a boundary value. Verify that the result contains exactly the selected cases, with no lost or duplicated entries.|Проверьте несколько разных случаев и значение на границе. Убедитесь, что в результате только нужные данные, без пропусков и дублей.|Перевірте кілька різних випадків і значення на межі. Переконайтеся, що в результаті лише потрібні дані, без пропусків і дублів."),
    local("Check the effect visible to the user. Also verify that a neighboring component, tab or item remains unaffected when applicable.|Проверьте эффект, который видит пользователь. Где уместно, убедитесь, что соседний компонент, вкладка или товар не изменились.|Перевірте ефект, який бачить користувач. Де доречно, переконайтеся, що сусідній компонент, вкладка чи товар не змінилися."),
    local("Compare an allowed or ready case with one where a condition is missing. Make sure the result changes only at the intended boundary.|Сравните подходящий случай со случаем, где не выполнено одно условие. Результат должен меняться именно при нарушении нужного условия.|Порівняйте відповідний випадок із випадком, де не виконано одну умову. Результат має змінюватися саме за порушення потрібної умови."),
    local("Use synthetic session data. Test an allowed case and a denied, missing or expired case where it fits the contract.|Используйте тестовые данные сессии. Проверьте разрешённый случай и отказ, отсутствие данных или истечение срока, если это подходит задаче.|Використовуйте тестові дані сесії. Перевірте дозволений випадок і відмову, відсутність даних чи завершення терміну, якщо це відповідає задачі."),
    local("Verify that the helper can be called twice with different data without carrying over state. Keep return values stable for the same input.|Проверьте два вызова с разными данными: состояние не должно переноситься между ними. Для одинаковых входов результат должен совпадать.|Перевірте два виклики з різними даними: стан не має переходити між ними. Для однакових входів результат має збігатися."),
    local("Make one test fixture differ in a single field or event. Verify that the function reports the intended difference and preserves the rest.|Измените одно поле или событие в тестовой фикстуре. Проверьте, что функция отражает именно это отличие и сохраняет остальное.|Змініть одне поле чи подію в тестовій фікстурі. Перевірте, що функція відображає саме цю відмінність і зберігає решту."),
    local("Check both a passing and a failing fixture. Confirm the complete result, including ordering and units where they are part of the contract.|Проверьте успешную и ошибочную фикстуры. Сверьте результат целиком, включая порядок и единицы измерения, если они важны в задаче.|Перевірте успішну й помилкову фікстури. Звірте результат повністю, зокрема порядок і одиниці вимірювання, якщо вони важливі в задачі."),
]

const followUpByLevel = [
    local("Add a new input case with two different values and explain why the result is correct before running it.|Придумайте новый пример с двумя разными значениями и объясните ожидаемый результат до запуска.|Придумайте новий приклад із двома різними значеннями й поясніть очікуваний результат до запуску."),
    local("Create a second local HTML fixture with similar elements in a different order. Check that the existing locator still selects the intended one.|Сделайте вторую локальную HTML-фикстуру с похожими элементами в другом порядке. Проверьте, что локатор находит нужный элемент.|Створіть другу локальну HTML-фікстуру зі схожими елементами в іншому порядку. Перевірте, що локатор знаходить потрібний елемент."),
    local("Prepare a second fixture with the same visible behavior but different input data. Run the same helper against both fixtures without changing its implementation.|Сделайте вторую фикстуру с тем же поведением и другими входными данными. Запустите один помощник на обеих фикстурах без изменения его кода.|Створіть другу фікстуру з тією самою поведінкою та іншими вхідними даними. Запустіть один помічник на обох фікстурах без зміни коду."),
    local("Model an unavailable or unexpected result with a local fixture. Write down what your test should report before implementing that branch.|Смоделируйте недоступный или неожиданный результат локальной фикстурой. Сначала опишите, что проверка должна сообщить для этой ветки.|Змоделюйте недоступний чи неочікуваний результат локальною фікстурою. Спочатку опишіть, що перевірка має повідомити для цієї гілки."),
    local("Build a three-case run with distinct IDs and record which cases are expected to pass. Make sure the names still identify the cases after reordering the inputs.|Подготовьте три случая с разными ID и запишите, какие должны пройти. Проверьте, что их имена остаются однозначными после перестановки входных данных.|Підготуйте три випадки з різними ID і запишіть, які мають пройти. Перевірте, що їхні назви залишаються однозначними після перестановки вхідних даних."),
    local("Add a nearby user action that should have no effect on the result. Confirm that your original assertions still detect the one interaction that does matter.|Добавьте соседнее действие пользователя, которое не должно менять результат. Убедитесь, что исходные проверки выделяют действие, которое действительно влияет на результат.|Додайте сусідню дію користувача, яка не має змінювати результат. Переконайтеся, що початкові перевірки виділяють дію, яка дійсно впливає на результат."),
    local("Change one precondition at a time and write a short table of expected outcomes. Use the table to spot a rule you might otherwise forget to test.|Меняйте по одному предусловию и составьте таблицу ожидаемых результатов. По ней найдите правило, которое легко забыть проверить.|Змінюйте по одній передумові та складіть таблицю очікуваних результатів. За нею знайдіть правило, яке легко забути перевірити."),
    local("Create paired fixtures for two different roles or session states. Compare the allowed and denied results for the same operation.|Сделайте две фикстуры с разными ролями или состояниями сессии. Сравните разрешённое действие и отказ для одной операции.|Створіть дві фікстури з різними ролями чи станами сесії. Порівняйте дозволену дію та відмову для однієї операції."),
    local("Call the component or helper from two scenarios. Record what belongs in the reusable code and what each caller must decide on its own.|Вызовите компонент или помощник из двух сценариев. Отметьте, что входит в переиспользуемый код и что каждый сценарий задаёт самостоятельно.|Викличте компонент чи помічник із двох сценаріїв. Позначте, що належить до перевикористовуваного коду, а що кожний сценарій задає сам."),
    local("Collect before-and-after evidence from the two fixtures. Add a short diagnostic message that identifies the failing criterion and its observed value.|Соберите данные до и после изменения фикстуры. Добавьте короткое диагностическое сообщение с нарушенным условием и фактическим значением.|Зберіть дані до й після зміни фікстури. Додайте коротке діагностичне повідомлення з порушеною умовою й фактичним значенням."),
    local("Write down how a colleague can reproduce the failure in CI. Include the required input, one command or action, and the expected artifact or output.|Опишите, как коллега воспроизведёт ошибку в CI. Укажите нужные данные, одну команду или действие и ожидаемый артефакт или вывод.|Опишіть, як колега відтворить помилку в CI. Укажіть потрібні дані, одну команду чи дію та очікуваний артефакт або результат."),
]

type Extra = { steps?: Localized[], examples: string[], followUp?: Localized }
const extras: Record<string, Extra> = {
    normalize_url: {
        steps: [
            local("Trim whitespace only at the outside of the incoming string.|Уберите пробельные символы только по краям входной строки.|Приберіть пробільні символи лише з країв вхідного рядка."),
            local("Remove any run of trailing slashes. Preserve the scheme, host and the rest of the path.|Уберите все слеши в конце. Сохраните схему, домен и остальную часть пути.|Приберіть усі скісні риски в кінці. Збережіть схему, домен та решту шляху."),
            local("Return the cleaned string. Check a dirty URL and an already normalized one.|Верните очищенную строку. Проверьте вход с лишними символами и уже нормализованный адрес.|Поверніть очищений рядок. Перевірте адресу із зайвими символами й уже нормалізовану адресу."),
        ],
        examples: [
            'normalize_url("  https://demo.test/api///  ") == "https://demo.test/api"',
            'normalize_url("https://demo.test") == "https://demo.test"',
            'normalize_url("https://demo.test/v1/items/") == "https://demo.test/v1/items"',
        ],
        followUp: local(
            "Add build_endpoint(base_url, endpoint). Normalize the base with your function and combine it with the endpoint using exactly one separator. Example: build_endpoint('https://demo.test/api///', '/users') returns 'https://demo.test/api/users'.|Добавьте build_endpoint(base_url, endpoint). Очистите базовый адрес своей функцией и соедините его с endpoint через один слеш. Пример: build_endpoint('https://demo.test/api///', '/users') возвращает 'https://demo.test/api/users'.|Додайте build_endpoint(base_url, endpoint). Очистіть базову адресу своєю функцією й з’єднайте її з endpoint через одну скісну риску. Приклад: build_endpoint('https://demo.test/api///', '/users') повертає 'https://demo.test/api/users'.",
        ),
    },
    version_label: { examples: ['version_label(3, 13) == "v3.13"', 'version_label(0, 12) == "v0.12"'] },
    get_timeout: { examples: ['get_timeout({}) == 5000', 'get_timeout({"timeout": 0}) == 0'] },
    failed_names: { examples: ['failed_names([{"name": "login", "status": "failed"}]) == ["login"]', 'failed_names([]) == []'] },
    should_run: { examples: ['should_run(True, False) is True', 'should_run(True, True) is False'] },
    retry_count: { examples: ['retry_count(" 2 ") == 2', 'retry_count("unknown") == 0', 'retry_count("-3") == 0'] },
    status_parts: { examples: ['status_parts(" login : failed: timeout ") == ("login", "failed: timeout")'] },
    totals: { examples: ['totals(["passed", "failed", "passed"]) == {"passed": 2, "failed": 1}', 'totals([]) == {}'] },
    unique_ids: { examples: ['unique_ids(["b", "a", "b", "c"]) == ["b", "a", "c"]'] },
    severity: { examples: ['severity(4) == "blocker"', 'severity(3) == "high"', 'severity(1) == "normal"'] },
    fastest_first: { examples: ['fastest_first([{"ms": 40}, {"ms": 5}]) == [{"ms": 5}, {"ms": 40}]'] },
    browser_name: { examples: ['browser_name({}) == "chromium"', 'browser_name({"browser": {"name": "webkit"}}) == "webkit"'] },
    version_at_least: { examples: ['version_at_least("3.13.1", (3, 9)) is True', 'version_at_least("3.8", (3, 9)) is False'] },
    merge_settings: { examples: ['merge_settings({"retries": 0, "headless": True}, {"retries": 2})', '# {"retries": 2, "headless": True}'] },
    read_async: { examples: ["async def fetch():","    return {\"ready\": True}","","read_async(fetch) == {\"ready\": True}"] },
    group_steps: { examples: ["group_steps([(\"login\", \"start\"), (\"login\", \"done\")])","# {\"login\": [\"start\", \"done\"]}"] },
    select_marker: { examples: ["select_marker([(\"login\", [\"smoke\"]), (\"export\", [\"slow\"])], \"smoke\")","# [\"login\"]"] },
    mismatches: { examples: ["mismatches([(\"status\", 500, 200), (\"qty\", 2, 2)]) == [\"status\"]"] },
    poll: { examples: ["poll(lambda: \"ready\", \"ready\", 3) is True","poll(lambda: \"pending\", \"ready\", 3) is False"] },
    test_matrix: { examples: ["test_matrix([\"chromium\"], [390, 1280])","# [(\"chromium\", 390), (\"chromium\", 1280)]"] },
    case_id: { examples: ["case_id(\"WebKit\", \"Mobile\") == \"webkit-mobile\""] },
    report_totals: { examples: ["report_totals([\"passed\", \"failed\", \"passed\"])","# {\"passed\": 2, \"failed\": 1, \"skipped\": 0}"] },
    retry_outcome: { examples: ["retry_outcome([\"failed\", \"passed\"]) == \"flaky\"","retry_outcome([\"failed\", \"failed\"]) == \"failed\""] },
    shard: { examples: ["shard([\"a\", \"b\", \"c\", \"d\", \"e\"], 2, 1) == [\"b\", \"d\"]"] },
    worker_count: { examples: ["worker_count(8, 20, 4) == 4","worker_count(8, 0, 4) == 1"] },
    best_locator: { examples: ["best_locator([\"css\", \"label\"]) == \"label\"","best_locator([]) is None"] },
    can_click: { examples: ["can_click(True, True, True, True) is True","can_click(True, True, False, True) is False"] },
    browser_options: { examples: ["browser_options(\"chrome\") == {\"channel\": \"chrome\"}","browser_options(\"chromium\") == {}"] },
    should_mock: { examples: ["should_mock(\"GET\", \"https://demo.test/api/catalog/a\") is True","should_mock(\"POST\", \"https://demo.test/api/catalog/a\") is False"] },
    allowed_action: { examples: ["allowed_action({\"viewer\": [\"read\"]}, \"viewer\", \"read\") is True","allowed_action({\"viewer\": [\"read\"]}, \"viewer\", \"write\") is False"] },
    fixture_order: { examples: ["fixture_order({\"page\": [\"context\"], \"context\": [\"browser\"]}, \"page\")","# [\"browser\", \"context\", \"page\"]"] },
    retry_delay: { examples: ["retry_delay(2, 0, 10) == 2","retry_delay(2, 4, 10) == 10"] },
    pixel_diff: { examples: ["pixel_diff([0, 4, 8, 4], [0, 5, 8, 9]) == 0.5"] },
    latency_percentile: { examples: ["latency_percentile([100, 11, 20, 31], 75) == 31","latency_percentile([], 95) is None"] },
    contract_errors: { examples: ["contract_errors({\"id\": True}, {\"id\": int, \"name\": str}) == [\"id\", \"name\"]"] },
    attachment: { examples: ["attachment(\"trace\", \"bundle.zip\")[\"type\"] == \"application/zip\""] },
    failed_thresholds: { examples: ["failed_thresholds({\"p95_ms\": 501, \"error_rate\": 0.01}, {\"p95_ms\": 500, \"error_rate\": 0.01})","# [\"p95_ms\"]"] },
    save_changes: {
        steps: [
            local("Locate the button with accessible name Save changes by role.|Найдите по роли кнопку с доступным именем Save changes.|Знайдіть за роллю кнопку з доступною назвою Save changes."),
            local("Click that button on the supplied page. A matching text inside another element should not count.|Нажмите эту кнопку на переданной странице. Совпадающий текст внутри другого элемента не должен считаться кнопкой.|Натисніть цю кнопку на переданій сторінці. Текст, що збігається всередині іншого елемента, не має вважатися кнопкою."),
            local("Check that the Save changes control reacted, while the Cancel control still works.|Проверьте реакцию кнопки Save changes и убедитесь, что кнопка Cancel по-прежнему доступна.|Перевірте реакцію кнопки Save changes і переконайтеся, що кнопка Cancel досі доступна."),
        ],
        examples: [],
        followUp: local("Create a page with Save changes buttons in two sections. Adapt your helper to accept a section locator so it clicks only the intended button.|Создайте страницу с двумя кнопками Save changes в разных разделах. Добавьте отдельный помощник, который принимает локатор раздела и нажимает только нужную кнопку.|Створіть сторінку з двома кнопками Save changes у різних розділах. Додайте окремий помічник, який приймає локатор розділу й натискає лише потрібну кнопку."),
    },
    fill_login: {
        steps: [
            local("Find Email and Password by their form labels.|Найдите поля Email и Password по подписям формы.|Знайдіть поля Email і Password за підписами форми."),
            local("Use the email and password passed to the function. Keep the fields distinct.|Введите переданные email и password в соответствующие поля.|Введіть передані email і password у відповідні поля."),
            local("Read both field values after filling. Check a second call with different test credentials.|Сверьте значения обоих полей. Повторите вызов с другими тестовыми данными.|Звірте значення обох полів. Повторіть виклик з іншими тестовими даними."),
        ],
        examples: [],
        followUp: local("Create a second login fixture with a visible helper message and a disabled Submit button. Verify that filling the fields does not inadvertently submit the form.|Создайте вторую форму входа с подсказкой и недоступной кнопкой Submit. Убедитесь, что после заполнения полей форма не отправилась.|Створіть другу форму входу з підказкою й недоступною кнопкою Submit. Переконайтеся, що після заповнення полів форма не надіслалася."),
    },
    wait_for_result: {
        steps: [
            local("Locate the status element on the supplied page.|Найдите элемент с ролью status на переданной странице.|Знайдіть елемент із роллю status на переданій сторінці."),
            local("Wait until the status becomes visible. Let Playwright wait for the actual state.|Дождитесь видимости status. Пусть Playwright ожидает конкретное состояние.|Дочекайтеся видимості status. Нехай Playwright очікує конкретний стан."),
            local("Read and return the result after the wait. Check that the initial Loading text is not returned.|После ожидания прочитайте и верните результат. Проверьте, что начальный текст Loading не возвращается.|Після очікування прочитайте й поверніть результат. Перевірте, що початковий текст Loading не повертається."),
        ],
        examples: [],
        followUp: local("Model a visible status that changes from Pending to Ready. Write a separate check that waits for the exact text, and compare it with waiting only for visibility.|Смоделируйте видимый статус, который меняется с Pending на Ready. Напишите отдельную проверку с ожиданием точного текста и сравните её с ожиданием видимости.|Змоделюйте видимий статус, що змінюється з Pending на Ready. Напишіть окрему перевірку з очікуванням точного тексту й порівняйте її з очікуванням видимості."),
    },
    mock_profile: {
        steps: [
            local("Register a route for the profile endpoint on the page provided to the function.|Зарегистрируйте обработчик маршрута профиля на переданной странице.|Зареєструйте обробник маршруту профілю на переданій сторінці."),
            local("Fulfil the matched request with JSON containing the name supplied as an argument.|Ответьте на подходящий запрос JSON-объектом с переданным значением name.|Відповідайте на відповідний запит JSON-об’єктом із переданим значенням name."),
            local("Repeat the check with a different name and ensure the route still returns the current value.|Повторите проверку с другим именем и убедитесь, что маршрут возвращает актуальное значение.|Повторіть перевірку з іншим ім’ям і переконайтеся, що маршрут повертає поточне значення."),
        ],
        examples: [],
        followUp: local("Add a separate offline mock for a 404 profile. Verify that the interface shows an empty-state message instead of a previous profile name.|Сделайте отдельную подмену ответа 404 для отсутствующего профиля. Проверьте, что интерфейс показывает сообщение об отсутствии данных, а не имя старого профиля.|Зробіть окрему підміну відповіді 404 для відсутнього профілю. Перевірте, що інтерфейс показує повідомлення про відсутність даних, а не ім’я старого профілю."),
    },
    place_order: {
        steps: [
            local("Set the Quantity field to the supplied quantity. Locate the field by its label.|Установите переданное количество в поле Quantity. Найдите поле по подписи.|Установіть передану кількість у полі Quantity. Знайдіть поле за підписом."),
            local("Click the button named Place order.|Нажмите кнопку с именем Place order.|Натисніть кнопку з назвою Place order."),
            local("Use a Playwright assertion to check that the element with the status role displays Order confirmed.|Через проверку Playwright убедитесь, что элемент с ролью status показывает Order confirmed.|Через перевірку Playwright переконайтеся, що елемент із роллю status показує Order confirmed."),
        ],
        examples: [],
        followUp: local("Add a local fixture where Place order is disabled for quantity zero. Show a separate check proving that an order cannot be confirmed from this state.|Добавьте локальную фикстуру, где кнопка Place order недоступна при нулевом количестве. Отдельной проверкой покажите, что заказ в этом состоянии не подтверждается.|Додайте локальну фікстуру, де кнопка Place order недоступна за нульової кількості. Окремою перевіркою покажіть, що замовлення в цьому стані не підтверджується."),
    },
}

function wrapComment(text: string) {
    const words = text.trim().split(/\s+/)
    const lines: string[] = []
    let line = ""
    for (const word of words) {
        if (line && line.length + word.length + 1 > 84) {
            lines.push("# " + line)
            line = word
        } else {
            line = line ? line + " " + word : word
        }
    }
    if (line) lines.push("# " + line)
    return lines.join("\n")
}

function getExercise(description: string) {
    const heading = /^## (?:Завдання|Задание|Your exercise)$/m.exec(description)
    if (!heading || heading.index === undefined) throw new Error("Missing Python exercise prompt")
    const remaining = description.slice(heading.index + heading[0].length).trim().split(/\n\n+/)
    const notes = remaining.findIndex(text => /^(?:\[(?:Документація|Документация|Documentation)\]|The checker opens |При запуске проверка |Під час запуску перевірка )/.test(text))
    const prompt = (notes < 0 ? remaining : remaining.slice(0, notes)).join(" ")
    if (!prompt) throw new Error("Empty Python exercise prompt")
    return {
        heading: heading[0],
        theory: description.slice(0, heading.index).trimEnd(),
        prompt,
        notes: notes < 0 ? [] : remaining.slice(notes),
    }
}

export function practiceCurriculum() {
    return theoryCurriculum().map(module => ({
        ...module,
        lessons: module.lessons.map(lesson => {
            const signature = lesson.starter.match(/^(?:def|class) (\w+)(?:\(([^)]*)\))?/m)
            if (!signature) throw new Error("Missing Python practice signature: " + lesson.title[2])
            const details = extras[signature[1]]
            const browserInput = /(?:^|,\s*)(?:page|context|browser)(?:\s*:|\s*,|$)/.test(signature[2] ?? "") || signature[1] === "SearchPage"

            const exercises = lesson.description.map(getExercise)
            const steps = exercises.map((exercise, locale) => {
                if (details?.steps) return details.steps.map(step => step[locale])
                return [
                    exercise.prompt,
                    (browserInput ? format.interaction : format.contract)[locale],
                    reviewByLevel[module.order][locale],
                ]
            })
            const description = exercises.map((exercise, locale) => {
                const extra = details?.followUp ?? followUpByLevel[module.order]
                const example = details?.examples?.length
                    ? "\n\n### " + format.examples[locale] + "\n\n\x60\x60\x60python\n" + details.examples.join("\n") + "\n\x60\x60\x60"
                    : ""
                const tasks = steps[locale].map((step, index) => (index + 1) + ". " + step).join("\n")
                return [
                    exercise.theory,
                    exercise.heading,
                    "### " + format.steps[locale],
                    tasks + example,
                    "### " + format.followUp[locale],
                    extra[locale],
                    ...exercise.notes,
                ].join("\n\n")
            }) as Localized
            const starters = steps.map((items, locale) => {
                const comments = items.map((step, index) => wrapComment("TODO " + (index + 1) + ". " + step.replace(/\x60/g, "")))
                const sample = details?.examples?.filter(example => example.trim()).slice(0, 2).map(example => wrapComment(example.replace(/^# /, ""))) ?? []
                const hint = sample.length ? ["# " + format.examples[locale], ...sample] : []
                return ["# " + lesson.title[locale], ...comments, ...hint].join("\n") + "\n\n" + lesson.starter
            }) as Localized
            return { ...lesson, description, starters }
        }),
    }))
}

export { originalCurriculum, theoryCurriculum }
