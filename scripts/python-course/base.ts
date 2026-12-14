import type { Lesson, Localized } from "./lesson"

type Module = {
    order: number
    title: Localized
    lessons: Lesson[]
}

function browserChecks(imports: string, body: string) {
    return [
        "from playwright.sync_api import sync_playwright",
        imports,
        "with sync_playwright() as playwright:",
        "    browser = playwright.chromium.launch()",
        "    page = browser.new_page()",
        ...body.trim().split("\n").map(line => "    " + line),
    ].join("\n")
}

export const baseCurriculum: Module[] = [
    {
        order: 0,
        title: ["Рівень 0 — Основи Python", "Уровень 0 — Основы Python", "Level 0 — Python foundations"],
        lessons: [
            {
                title: ["Словники та значення за замовчуванням", "Словари и значения по умолчанию", "Dictionaries and defaults"],
                description: [
                    "Метод dict.get читає значення за ключем і повертає запасне значення, якщо ключа немає.\n\nНапишіть функцію get_timeout(settings). Поверніть значення timeout, якщо воно задане, або 5000 за замовчуванням. Значення 0 слід зберегти.",
                    "Метод dict.get читает значение по ключу и возвращает запасное значение, если ключа нет.\n\nНапишите функцию get_timeout(settings). Верните значение timeout, если оно задано, или 5000 по умолчанию. Значение 0 должно сохраняться.",
                    "The dict.get method reads a key and returns a fallback if the key is absent.\n\nImplement get_timeout(settings). Return the timeout when present or 5000 by default. Preserve an explicit value of 0.",
                ],
                starter: "def get_timeout(settings: dict) -> int:\n    # TODO\n    pass\n",
                checks: "from solution import get_timeout\nassert get_timeout({}) == 5000\nassert get_timeout({'timeout': 9000}) == 9000\nassert get_timeout({'timeout': 0}) == 0\n",
            },
            {
                title: ["Фільтрація результатів", "Фильтрация результатов", "Filtering results"],
                description: [
                    "Списковий вираз з умовою залишає елементи, для яких умова істинна.\n\nНапишіть failed_names(results). Поверніть імена записів зі статусом failed у початковому порядку. Кожен запис має ключі name і status.",
                    "Генератор списка с условием оставляет элементы, для которых условие истинно.\n\nНапишите failed_names(results). Верните имена записей со статусом failed в исходном порядке. У каждой записи есть ключи name и status.",
                    "A list comprehension can include a condition to filter entries.\n\nImplement failed_names(results). Return the names of entries whose status is failed, in input order. Each entry contains name and status.",
                ],
                starter: "def failed_names(results: list[dict]) -> list[str]:\n    # TODO\n    pass\n",
                checks: "from solution import failed_names\nassert failed_names([]) == []\nassert failed_names([{'name': 'b', 'status': 'failed'}, {'name': 'ok', 'status': 'passed'}, {'name': 'a', 'status': 'failed'}]) == ['b', 'a']\n",
            },
        ],
    },
    {
        order: 4,
        title: ["Рівень 4 — Локатори Playwright", "Уровень 4 — Локаторы Playwright", "Level 4 — Playwright locators"],
        lessons: [
            {
                title: ["Кнопка та її доступна назва", "Кнопка и её доступное имя", "Buttons and accessible names"],
                description: [
                    "get_by_role шукає елемент за роллю та доступною назвою.\n\nНапишіть save_changes(page). Натисніть кнопку «Save changes» за допомогою get_by_role. Сторінка вже відкрита.",
                    "get_by_role ищет элемент по роли и доступному имени.\n\nНапишите save_changes(page). Нажмите кнопку «Save changes» с помощью get_by_role. Страница уже открыта.",
                    "get_by_role finds an element by its role and accessible name.\n\nImplement save_changes(page). Click the button named “Save changes” using get_by_role. The page is already open.",
                ],
                starter: "from playwright.sync_api import Page\n\ndef save_changes(page: Page) -> None:\n    # TODO\n    pass\n",
                checks: browserChecks("from solution import save_changes", "page.set_content('<button>Cancel</button><button onclick=\"this.disabled=true\">Save changes</button>')\nsave_changes(page)\nassert page.get_by_role('button', name='Save changes').is_disabled()\nassert page.get_by_role('button', name='Cancel').is_enabled()"),
            },
            {
                title: ["Форма входу за підписами полів", "Форма входа по подписям полей", "Login form by field labels"],
                description: [
                    "get_by_label знаходить поле за підписом. Метод fill замінює його значення.\n\nНапишіть fill_login(page, email, password). Заповніть поля «Email» та «Password» переданими значеннями.",
                    "get_by_label находит поле по подписи. Метод fill заменяет его значение.\n\nНапишите fill_login(page, email, password). Заполните поля «Email» и «Password» переданными значениями.",
                    "get_by_label finds an input by label. The fill method replaces its value.\n\nImplement fill_login(page, email, password). Fill the fields named “Email” and “Password” with the provided values.",
                ],
                starter: "from playwright.sync_api import Page\n\ndef fill_login(page: Page, email: str, password: str) -> None:\n    # TODO\n    pass\n",
                checks: browserChecks("from solution import fill_login", "page.set_content('<label>Email<input type=email></label><label>Password<input type=password></label>')\nfill_login(page, 'qa@example.test', 'practice-only')\nassert page.get_by_label('Email').input_value() == 'qa@example.test'\nassert page.get_by_label('Password').input_value() == 'practice-only'"),
            },
        ],
    },
    {
        order: 8,
        title: ["Рівень 8 — Архітектура тестів Python", "Уровень 8 — Архитектура тестов Python", "Level 8 — Python test architecture"],
        lessons: [
            {
                title: ["Page Object для пошуку", "Page Object для поиска", "A search Page Object"],
                description: [
                    "Page Object зберігає локатори та дії, доступні тесту як методи класу.\n\nРеалізуйте SearchPage.search(query): заповніть поле «Search query» і натисніть кнопку «Search».",
                    "Page Object хранит локаторы и действия, доступные тесту как методы класса.\n\nРеализуйте SearchPage.search(query): заполните поле «Search query» и нажмите кнопку «Search».",
                    "A Page Object groups locators and actions into class methods used by tests.\n\nImplement SearchPage.search(query): fill “Search query” and click “Search”.",
                ],
                starter: "from playwright.sync_api import Page\n\nclass SearchPage:\n    def __init__(self, page: Page):\n        self.page = page\n\n    def search(self, query: str) -> None:\n        # TODO\n        pass\n",
                checks: browserChecks("from solution import SearchPage", "page.set_content('<label>Search query<input></label><button onclick=\"document.querySelector(\\'output\\').textContent=document.querySelector(\\'input\\').value\">Search</button><output></output>')\nSearchPage(page).search('playwright')\nassert page.locator('output').inner_text() == 'playwright'"),
            },
            {
                title: ["Підміна відповіді API", "Подмена ответа API", "Mocking an API response"],
                description: [
                    "page.route перехоплює запит, а route.fulfill повертає підготовлену відповідь.\n\nНапишіть mock_profile(page, name). Перехопіть **/api/profile та поверніть JSON з полем name. Сторінку відкриє тест.",
                    "page.route перехватывает запрос, а route.fulfill возвращает подготовленный ответ.\n\nНапишите mock_profile(page, name). Перехватите **/api/profile и верните JSON с полем name. Тест сам откроет страницу.",
                    "page.route intercepts a request, and route.fulfill supplies a controlled response.\n\nImplement mock_profile(page, name). Intercept **/api/profile and return JSON containing the name. The test opens the page.",
                ],
                starter: "from playwright.sync_api import Page\n\ndef mock_profile(page: Page, name: str) -> None:\n    # TODO\n    pass\n",
                checks: browserChecks("from solution import mock_profile\nfrom playwright.sync_api import expect", "page.route('https://profile.example.test/', lambda route: route.fulfill(content_type='text/html', body=\"<p id='name'></p><script>fetch('/api/profile').then(r => r.json()).then(data => document.querySelector('#name').textContent = data.name)</script>\"))\nmock_profile(page, 'Ada')\npage.goto('https://profile.example.test/')\nexpect(page.locator('#name')).to_have_text('Ada')"),
            },
        ],
    },

    {
        order: 1,
        title: ["Рівень 1 — Перша сторінка", "Уровень 1 — Первая страница", "Level 1 — The first page"],
        lessons: [{
            title: ["Перевірка заголовка документа", "Проверка заголовка документа", "Checking the document title"],
            description: [
                "page.title() повертає заголовок поточного документа.\n\nНапишіть get_title(page). Поверніть заголовок відкритої сторінки.",
                "page.title() возвращает заголовок текущего документа.\n\nНапишите get_title(page). Верните заголовок открытой страницы.",
                "page.title() returns the current document title.\n\nImplement get_title(page). Return the title of the open page.",
            ],
            starter: "from playwright.sync_api import Page\n\ndef get_title(page: Page) -> str:\n    # TODO\n    pass\n",
            checks: browserChecks("from solution import get_title", "page.set_content('<title>Practice Store</title>')\nassert get_title(page) == 'Practice Store'\npage.set_content('<title>Inventory</title>')\nassert get_title(page) == 'Inventory'"),
        }],
    },
    {
        order: 2,
        title: ["Рівень 2 — Твердження", "Уровень 2 — Проверки", "Level 2 — Assertions"],
        lessons: [{
            title: ["Текст повідомлення", "Текст сообщения", "Status message text"],
            description: [
                "expect(locator).to_have_text(...) повторює перевірку, доки текст не збігатиметься або не спливе час.\n\nРеалізуйте assert_status(page, message). Перевірте текст елемента з роллю status.",
                "expect(locator).to_have_text(...) повторяет проверку до совпадения текста или истечения тайм-аута.\n\nРеализуйте assert_status(page, message). Проверьте текст элемента с ролью status.",
                "expect(locator).to_have_text(...) retries until the text matches or the timeout expires.\n\nImplement assert_status(page, message). Assert the text of the element with the status role.",
            ],
            starter: "from playwright.sync_api import Page, expect\n\ndef assert_status(page: Page, message: str) -> None:\n    # TODO\n    pass\n",
            checks: browserChecks("from solution import assert_status", "page.set_default_timeout(1000)\npage.set_content('<div role=status>Saved</div>')\nassert_status(page, 'Saved')\ntry:\n    assert_status(page, 'Missing')\nexcept AssertionError:\n    pass\nelse:\n    raise AssertionError('A mismatched status should fail')"),
        }],
    },
    {
        order: 3,
        title: ["Рівень 3 — Контексти браузера", "Уровень 3 — Контексты браузера", "Level 3 — Browser contexts"],
        lessons: [{
            title: ["Параметри контексту", "Параметры контекста", "Context settings"],
            description: [
                "browser.new_context створює окремий контекст браузера. Через locale задається мова браузерних API.\n\nРеалізуйте new_localized_context(browser, locale). Поверніть новий контекст із заданою мовою.",
                "browser.new_context создаёт отдельный контекст браузера. Параметр locale задаёт язык браузерных API.\n\nРеализуйте new_localized_context(browser, locale). Верните новый контекст с заданным языком.",
                "browser.new_context creates a separate browser context. The locale option sets the language exposed by browser APIs.\n\nImplement new_localized_context(browser, locale). Return a new context configured with that locale.",
            ],
            starter: "from playwright.sync_api import Browser, BrowserContext\n\ndef new_localized_context(browser: Browser, locale: str) -> BrowserContext:\n    # TODO\n    pass\n",
            checks: browserChecks("from solution import new_localized_context", "uk = new_localized_context(browser, 'uk-UA')\nfr = new_localized_context(browser, 'fr-FR')\nassert uk is not fr\nassert uk.new_page().evaluate('navigator.language') == 'uk-UA'\nassert fr.new_page().evaluate('navigator.language') == 'fr-FR'"),
        }],
    },
    {
        order: 5,
        title: ["Рівень 5 — Таблиці", "Уровень 5 — Таблицы", "Level 5 — Tables"],
        lessons: [{
            title: ["Локатор усередині рядка", "Локатор внутри строки", "Locators within a row"],
            description: [
                "Після пошуку рядка можна шукати елементи лише всередині нього.\n\nРеалізуйте open_order(page, order_id). Знайдіть рядок із заданим номером і натисніть його кнопку «Open».",
                "После поиска строки можно искать элементы только внутри неё.\n\nРеализуйте open_order(page, order_id). Найдите строку с заданным номером и нажмите её кнопку «Open».",
                "Once a row has been located, you can search for elements inside it.\n\nImplement open_order(page, order_id). Find the row for the supplied ID and click its “Open” button.",
            ],
            starter: "from playwright.sync_api import Page\n\ndef open_order(page: Page, order_id: str) -> None:\n    # TODO\n    pass\n",
            checks: browserChecks("from solution import open_order", "page.set_content('<table><tr><td>A-01</td><td><button onclick=\"this.disabled=true\">Open</button></td></tr><tr><td>B-02</td><td><button onclick=\"this.disabled=true\">Open</button></td></tr></table>')\nopen_order(page, 'B-02')\nassert page.get_by_role('row').filter(has_text='B-02').get_by_role('button').is_disabled()\nassert page.get_by_role('row').filter(has_text='A-01').get_by_role('button').is_enabled()"),
        }],
    },
    {
        order: 6,
        title: ["Рівень 6 — Очікування", "Уровень 6 — Ожидания", "Level 6 — Waiting"],
        lessons: [{
            title: ["Очікування появи результату", "Ожидание появления результата", "Waiting for a visible result"],
            description: [
                "locator.wait_for(state='visible') завершується, коли елемент стає видимим.\n\nРеалізуйте wait_for_result(page). Дочекайтеся видимого елемента з роллю status і поверніть його текст.",
                "locator.wait_for(state='visible') завершается, когда элемент становится видимым.\n\nРеализуйте wait_for_result(page). Дождитесь видимого элемента с ролью status и верните его текст.",
                "locator.wait_for(state='visible') resolves after the element becomes visible.\n\nImplement wait_for_result(page). Wait for the status element to appear and return its text.",
            ],
            starter: "from playwright.sync_api import Page\n\ndef wait_for_result(page: Page) -> str:\n    # TODO\n    pass\n",
            checks: browserChecks("from solution import wait_for_result", "page.set_content('<p role=status hidden>Loading</p><script>setTimeout(() => { const p = document.querySelector(\\'p\\'); p.textContent=\\'Ready\\'; p.hidden=false; }, 1000)</script>')\nassert wait_for_result(page) == 'Ready'"),
        }],
    },
    {
        order: 7,
        title: ["Рівень 7 — Стан сесії", "Уровень 7 — Состояние сессии", "Level 7 — Session state"],
        lessons: [{
            title: ["Відновлення cookies", "Восстановление cookies", "Restoring cookies"],
            description: [
                "Метод storage_state створює знімок cookie та сховищ контексту, який можна передати як storage_state до browser.new_context.\n\nРеалізуйте restore_session(browser, state). Поверніть новий контекст зі станом, переданим як словник.",
                "Метод storage_state создаёт снимок cookie и хранилищ контекста. Его можно передать в browser.new_context через параметр storage_state.\n\nРеализуйте restore_session(browser, state). Верните новый контекст из состояния, переданного словарём.",
                "storage_state captures cookies and context storage. Pass the result to browser.new_context as its storage_state option.\n\nImplement restore_session(browser, state). Return a new context restored from the supplied state dictionary.",
            ],
            starter: "from playwright.sync_api import Browser, BrowserContext\n\ndef restore_session(browser: Browser, state: dict) -> BrowserContext:\n    # TODO\n    pass\n",
            checks: browserChecks("from solution import restore_session", "initial = browser.new_context()\ninitial.add_cookies([{'name': 'session', 'value': 'practice', 'url': 'https://example.test/'}])\nrestored = restore_session(browser, initial.storage_state())\nassert restored is not initial\nassert restored.cookies('https://example.test/')[0]['value'] == 'practice'"),
        }],
    },
    {
        order: 9,
        title: ["Рівень 9 — Діагностика", "Уровень 9 — Диагностика", "Level 9 — Diagnostics"],
        lessons: [{
            title: ["Трасування кроків браузера", "Трассировка шагов браузера", "Tracing browser steps"],
            description: [
                "context.tracing.start вмикає запис, а context.tracing.stop(path=...) зберігає архів.\n\nРеалізуйте trace_page(context, path): увімкніть трасування, відкрийте сторінку з текстом «Trace demo» та збережіть трасу у path.",
                "context.tracing.start включает запись, а context.tracing.stop(path=...) сохраняет архив.\n\nРеализуйте trace_page(context, path): включите трассировку, откройте страницу с текстом «Trace demo» и сохраните трассу в path.",
                "context.tracing.start starts recording and context.tracing.stop(path=...) saves an archive.\n\nImplement trace_page(context, path): start tracing, open a page containing “Trace demo”, and save the trace to path.",
            ],
            starter: "from playwright.sync_api import BrowserContext\n\ndef trace_page(context: BrowserContext, path: str) -> None:\n    # TODO\n    pass\n",
            checks: browserChecks("from solution import trace_page\nfrom zipfile import ZipFile", "context = browser.new_context()\ntrace_page(context, 'lesson-trace.zip')\nwith ZipFile('lesson-trace.zip') as archive:\n    assert any(name.endswith('.trace') for name in archive.namelist())\nassert any('Trace demo' in candidate.locator('body').inner_text() for candidate in context.pages)"),
        }],
    },
    {
        order: 10,
        title: ["Рівень 10 — Підсумковий сценарій", "Уровень 10 — Итоговый сценарий", "Level 10 — Final scenario"],
        lessons: [{
            title: ["Наскрізна перевірка замовлення", "Сквозная проверка заказа", "End-to-end order check"],
            description: [
                "Зберіть дії та твердження в один сценарій.\n\nНапишіть place_order(page, quantity). Виберіть quantity у полі «Quantity», натисніть «Place order» і перевірте текст «Order confirmed» в елементі з роллю status.",
                "Соберите действия и проверки в один сценарий.\n\nНапишите place_order(page, quantity). Выберите quantity в поле «Quantity», нажмите «Place order» и проверьте текст «Order confirmed» в элементе с ролью status.",
                "Combine interactions and assertions into one scenario.\n\nImplement place_order(page, quantity). Select quantity in the “Quantity” field, click “Place order”, and assert that the status element displays “Order confirmed”.",
            ],
            starter: "from playwright.sync_api import Page, expect\n\ndef place_order(page: Page, quantity: str) -> None:\n    # TODO\n    pass\n",
            checks: browserChecks("from solution import place_order", "page.set_content('<label>Quantity<select><option>1</option><option>2</option></select></label><button onclick=\"document.querySelector(\\'output\\').textContent=\\'Order confirmed\\'\">Place order</button><output role=status></output>')\nplace_order(page, '2')\nassert page.get_by_label('Quantity').input_value() == '2'\nassert page.get_by_role('status').inner_text() == 'Order confirmed'"),
        }],
    },
]
