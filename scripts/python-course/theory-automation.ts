import { browserExample as demo, theory as t } from "./theory-unit"

export const automationTheory = [
    t("login_object signin_object SearchPage cart_component exercise_component",
        "Consider a catalog page with a search box on desktop and a separate search component in a mobile menu. A shared helper saves repetition, but a locator scoped to the wrong root can make both tests interact with the desktop form.|На странице каталога есть поиск на десктопе и отдельный поиск в мобильном меню. Общая функция убирает дублирование, но при неверной области поиска оба теста могут работать с десктопной формой.|На сторінці каталогу є пошук на десктопі й окремий пошук у мобільному меню. Спільна функція прибирає дублювання, але за хибної області пошуку обидва тести можуть працювати з десктопною формою.",
        "A page object owns locators and actions for one page. A component object instead starts from a root locator and searches inside it. Give actions names such as search or sign_in, which describe the user flow. Let the test assert the result so a helper can serve both successful and failing scenarios.|Page Object хранит локаторы и действия одной страницы. Объект компонента начинает поиск с корневого локатора и ищет внутри. Называйте методы по пользовательскому действию, например search или sign_in. Проверку результата оставляйте тесту, чтобы метод подходил и для успешных сценариев, и для ошибок.|Page Object зберігає локатори й дії однієї сторінки. Об’єкт компонента починає пошук із кореневого локатора й шукає всередині. Називайте методи за користувацькою дією, наприклад search чи sign_in. Перевірку результату залишайте тесту, щоб метод підходив і для успішних сценаріїв, і для помилок.",
        "Do not let a component silently fall back to a global page locator. Two matching controls should cause you to tighten the scope, not to add an arbitrary index.|Не подменяйте поиск внутри компонента глобальным поиском по странице. Если нашлись две кнопки, уточните область поиска вместо произвольного индекса.|Не підміняйте пошук усередині компонента глобальним пошуком по сторінці. Якщо знайдено дві кнопки, уточніть область пошуку замість довільного індексу.",
        demo(`class QuantityControl:
    def __init__(self, root):
        self.field = root.get_by_role("spinbutton")

    def change_to(self, quantity):
        self.field.fill(str(quantity))

page.set_content('<section aria-label="Gift"><input type="number"></section>')
gift = QuantityControl(page.get_by_role("region", name="Gift"))
gift.change_to(2)
expect(gift.field).to_have_value("2")`)),
    t("after_dialog can_confirm poll click_when_ready can_click visibility_pair wait_for_result",
        "A checkout button may be visible while the price is recalculated. Clicking too early or relying on a fixed delay can produce a test that passes on a laptop and fails on CI.|Кнопка заказа может быть видна во время пересчёта цены. Ранний клик или фиксированная задержка делают тест нестабильным: на ноутбуке он проходит, в CI падает.|Кнопка замовлення може бути видимою під час перерахунку ціни. Ранній клік або фіксована затримка роблять тест нестабільним: на ноутбуці він проходить, у CI падає.",
        "Normal Playwright actions wait for their documented actionability conditions. For an explicit state, wait for the locator to become visible or hidden, or use a retrying expect assertion. A trial click checks actionability without performing the click. Poll when the source is not a locator, stop as soon as the required result appears, and bound the attempts.|Обычные действия Playwright ждут выполнения условий готовности. Когда важно конкретное состояние, дождитесь видимости или скрытия локатора либо используйте ожидающий expect. Пробный клик проверяет готовность без самого действия. Для источника вне интерфейса опрашивайте условие с ограничением попыток и останавливайтесь сразу при успехе.|Звичайні дії Playwright чекають виконання умов готовності. Коли важливий конкретний стан, дочекайтеся видимості чи приховування локатора або використайте очікувальний expect. Пробний клік перевіряє готовність без самої дії. Для джерела поза інтерфейсом опитуйте умову з обмеженням спроб і зупиняйтеся одразу за успіху.",
        "Visible is only one condition. A button can be visible while disabled or covered by another element. Keep immediate getters and waiting assertions distinct in test names and expectations.|Видимость — лишь одно условие. Видимая кнопка может быть недоступной или перекрытой. Различайте мгновенные проверки и проверки с ожиданием в названии и логике сценария.|Видимість — лише одна умова. Видима кнопка може бути недоступною або перекритою. Розрізняйте миттєві перевірки й перевірки з очікуванням у назві та логіці сценарію.",
        demo(`page.set_content("""
  <button disabled onclick="this.textContent='Sent'">Submit</button>
  <script>setTimeout(() => document.querySelector("button").disabled = false, 80)</script>
""")
button = page.get_by_role("button", name="Submit")
expect(button).to_be_enabled()
button.click()
expect(page.get_by_role("button")).to_have_text("Sent")`)),
    t("isolated_cookies use_fixture release_stack fixture_order report_title close_secondary",
        "An open tab or a stale shopping cart can make the next test pass for the wrong reason. Define who owns each resource, then close it when its scenario finishes, including failing scenarios.|Открытая вкладка или оставшаяся корзина могут привести к ложному успеху следующего теста. Определите, кто владеет ресурсом, и освобождайте его в конце сценария, в том числе при падении.|Відкрита вкладка чи залишений кошик можуть спричинити хибний успіх наступного тесту. Визначте, хто володіє ресурсом, і звільняйте його наприкінці сценарію, зокрема за падіння.",
        "Browser contexts separate cookies and other session state. A context can contain multiple pages when created explicitly with browser.new_context(). Register popup listeners before the click that opens a tab. For setup and teardown, create dependencies before use and release resources in reverse order using a context manager or finally.|Контексты браузера разделяют cookies и состояние сессии. Контекст, явно созданный через browser.new_context(), может содержать несколько страниц. Ожидание popup ставьте до открывающего клика. Зависимости создавайте до использования, а освобождайте в обратном порядке через контекстный менеджер или finally.|Контексти браузера розділяють cookies і стан сесії. Контекст, явно створений через browser.new_context(), може містити кілька сторінок. Очікування popup ставте до кліку, що відкриває вкладку. Залежності створюйте до використання, а звільняйте в зворотному порядку через контекстний менеджер або finally.",
        "Closing a whole context also closes its main page. When the task asks to clean up secondary tabs, keep the main Page reference and verify that it is still open.|Если закрыть контекст целиком, закроется и главная страница. При очистке вспомогательных вкладок сохраните ссылку на главную Page и убедитесь, что она осталась открытой.|Якщо закрити контекст цілком, закриється й головна сторінка. Прибираючи додаткові вкладки, збережіть посилання на головну Page й переконайтеся, що вона залишилася відкритою.",
        demo(`with browser.new_context() as context:
    report = context.new_page()
    report.set_content("<title>Run evidence</title>")
    assert report.title() == "Run evidence"
    assert len(context.pages) == 1

assert report.is_closed()
assert not page.is_closed()`)),
    t("get_json create_item",
        "A browser symptom can originate in the API. A direct API check helps confirm what the service sent before the interface formatted or filtered it.|Проблема в интерфейсе может начаться в API. Прямая проверка показывает, что сервис отправил до форматирования или фильтрации на странице.|Проблема в інтерфейсі може початися в API. Пряма перевірка показує, що сервіс надіслав до форматування чи фільтрування на сторінці.",
        "Separate HTTP status from the response body. For a GET, inspect status and parse JSON when the contract promises JSON. Use data= with a mapping for Playwright Python POST bodies, and verify the status appropriate to the action, such as 201 for a created record. Keeping the request context as a function parameter lets a test use a controlled substitute.|Разделяйте статус HTTP и тело ответа. Для GET проверяйте статус и разбирайте JSON, если его обещает контракт. Для POST в Playwright Python передавайте словарь через data= и сверяйте ожидаемый статус, например 201 при создании. Переданный в функцию контекст можно подменить управляемым двойником.|Розділяйте статус HTTP і тіло відповіді. Для GET перевіряйте статус і розбирайте JSON, якщо його обіцяє контракт. Для POST у Playwright Python передавайте словник через data= та звіряйте очікуваний статус, наприклад 201 під час створення. Переданий у функцію контекст можна підмінити керованим двійником.",
        "A service can return a successful HTTP status with incomplete data. Conversely, an error response might contain HTML instead of JSON. Check the status and the relevant data shape before trusting a field.|Сервис может вернуть успешный статус с неполными данными. Ошибка, наоборот, может прийти HTML-страницей. Проверяйте статус и форму данных, прежде чем полагаться на поле ответа.|Сервіс може повернути успішний статус із неповними даними. Помилка, навпаки, може надійти HTML-сторінкою. Перевіряйте статус і форму даних, перш ніж покладатися на поле відповіді.",
        `from types import SimpleNamespace

def order_exists(response):
    return response.status == 200 and "id" in response.json()

valid = SimpleNamespace(status=200, json=lambda: {"id": 42})
incomplete = SimpleNamespace(status=200, json=lambda: {"items": []})
assert order_exists(valid)
assert not order_exists(incomplete)`),
    t("mock_unavailable mock_message mock_profile service_state should_mock",
        "A component that depends on inventory must show a fallback when the service is unavailable. Waiting for a shared test service to fail is unreliable. A controlled route allows you to create the failure, assert the banner and repeat the test on demand.|Компонент остатков должен показать запасное состояние при сбое сервиса. Ждать реального падения общего стенда ненадёжно. Подмена конкретного маршрута даёт воспроизводимую ошибку для проверки баннера.|Компонент залишків має показати запасний стан за збою сервісу. Чекати реального падіння спільного стенда ненадійно. Підміна конкретного маршруту дає відтворювану помилку для перевірки банера.",
        "Register page.route before the action that sends the request. Target the narrowest relevant URL and method. route.fulfill controls status, body and content type; requests outside the expected scenario should retain their normal behavior. A fixture response should represent a known contract or a deliberate failure case.|Регистрируйте page.route до действия, отправляющего запрос. Ограничьте подмену нужным адресом и методом. route.fulfill задаёт статус, тело и тип содержимого. Остальные запросы сохраняют обычное поведение. Ответ фикстуры должен отражать известный контракт или выбранный сценарий ошибки.|Реєструйте page.route до дії, що надсилає запит. Обмежте підміну потрібною адресою й методом. route.fulfill задає статус, тіло й тип вмісту. Решта запитів зберігають звичайну поведінку. Відповідь фікстури має відображати відомий контракт або вибраний сценарій помилки.",
        "A catch-all mock can accidentally satisfy a broken request made to the wrong URL. Assert the intended endpoint or business result, and avoid using production hosts in the fixture.|Подмена всех запросов может случайно скрыть неверный URL. Проверяйте нужный маршрут или бизнес-результат и используйте в фикстуре тестовый адрес.|Підміна всіх запитів може випадково приховати хибний URL. Перевіряйте потрібний маршрут чи бізнес-результат і використовуйте у фікстурі тестову адресу.",
        demo(`url = "https://inventory.example.test/api/stock"
page.route(url, lambda route: route.fulfill(status=429, json={"reason": "rate_limit"}))
response = page.goto(url)
assert response.status == 429
assert response.json()["reason"] == "rate_limit"`)),
    t("frame_heading activate_widget shadow_button",
        "A payment form may be embedded in an iframe, while a design-system button may live in a shadow tree. Both look like part of the page to a user, but a locator must respect how the browser exposes the content.|Форма оплаты может быть в iframe, а кнопка дизайн-системы — в Shadow DOM. Пользователь видит их как часть страницы, но локатору важно учитывать устройство документа.|Форма оплати може бути в iframe, а кнопка дизайн-системи — у Shadow DOM. Користувач бачить їх як частину сторінки, але локатору важливо врахувати будову документа.",
        "An iframe contains a separate document. Use frame_locator to first select the frame and then search inside it. An open shadow root is different: Playwright locators can normally traverse it, so start with the host and locate the semantic control inside. Closed roots are outside that normal locator support.|В iframe отдельный документ. Сначала выберите фрейм через frame_locator, затем ищите внутри. В открытый Shadow DOM обычные локаторы Playwright умеют заходить: начните с хоста, затем найдите подходящий контрол. Закрытые корни этим способом недоступны.|В iframe окремий документ. Спершу виберіть фрейм через frame_locator, потім шукайте всередині. У відкритий Shadow DOM звичайні локатори Playwright вміють заходити: почніть із хоста й знайдіть потрібний елемент. Закриті корені цим способом недоступні.",
        "A search for a heading at page scope can find the parent document instead of the widget. Assert a value that is specific to the intended scope.|Поиск заголовка по всей странице может найти родительский документ вместо виджета. Проверьте значение, характерное именно для нужной области.|Пошук заголовка по всій сторінці може знайти батьківський документ замість віджета. Перевірте значення, характерне саме для потрібної області.",
        demo(`page.set_content("""
  <h1>Checkout</h1>
  <iframe id="help" srcdoc="<p role='status'>Support online</p>"></iframe>
""")
widget = page.frame_locator("#help")
expect(widget.get_by_role("status")).to_have_text("Support online")`)),
    t("enter_prompt cancel_delete",
        "Native alerts, prompts and confirmation dialogs block the page until they are resolved. Test both the branch where the user confirms and the branch where they cancel when the action can change data.|Нативные alerts, prompts и диалоги подтверждения блокируют страницу до ответа. Для действий, меняющих данные, стоит проверить и подтверждение, и отмену.|Нативні alerts, prompts і діалоги підтвердження блокують сторінку до відповіді. Для дій, що змінюють дані, варто перевірити і підтвердження, і скасування.",
        "Set a one-time dialog handler before the action. accept can supply text to a prompt; dismiss represents cancellation. Confirm success by inspecting the page afterward. A handler without an accept or dismiss leaves the triggering action blocked.|Установите одноразовый обработчик dialog до действия. accept может передать текст в prompt, а dismiss представляет отмену. Проверьте результат на странице. Без accept или dismiss действие останется заблокированным.|Установіть одноразовий обробник dialog до дії. accept може передати текст у prompt, а dismiss відповідає скасуванню. Перевірте результат на сторінці. Без accept або dismiss дія залишиться заблокованою.",
        "Checking only that a dialog opened misses its effect. For a cancel case, assert that the original record remains or that the application reports cancellation.|Проверка открытия диалога не показывает результат действия. При отмене убедитесь, что запись сохранилась или приложение явно сообщило об отмене.|Перевірка відкриття діалогу не показує результату дії. За скасування переконайтеся, що запис залишився або застосунок явно повідомив про скасування.",
        demo(`page.set_content("""
  <button onclick="document.querySelector('output').value =
    confirm('Send?') ? 'sent' : 'kept'">Send</button>
  <output role="status"></output>
""")
page.once("dialog", lambda dialog: dialog.dismiss())
page.get_by_role("button", name="Send").click()
expect(page.get_by_role("status")).to_have_text("kept")`)),
    t("download_name upload_csv download_records upload_all",
        "Clicking Export is only the beginning of a file test. The file may have the wrong name, contain the wrong rows, or be truncated. Uploads have a similar distinction between choosing a file and submitting the intended content.|Клик по Export — только начало проверки. Файл может иметь неверное имя, содержать другие строки или быть обрезанным. Для загрузки тоже важно различать выбор файла и передачу нужного содержимого.|Клік по Export — лише початок перевірки. Файл може мати хибне ім’я, містити інші рядки чи бути обрізаним. Для завантаження теж важливо розрізняти вибір файлу й передавання потрібного вмісту.",
        "Capture a download through expect_download before triggering it. Inspect suggested_filename, or read path() for content assertions using a format-aware parser such as csv.DictReader. For uploads, set_input_files accepts file paths or in-memory payloads with name, MIME type and buffer. A multiple input can receive a list of payloads.|Перехватите загрузку через expect_download до действия. Проверьте suggested_filename или прочитайте path() и разберите содержимое инструментом формата, например csv.DictReader. Для отправки set_input_files принимает пути либо объекты с именем, MIME-типом и байтами. Полю multiple можно передать список.|Перехопіть завантаження через expect_download до дії. Перевірте suggested_filename або прочитайте path() і розберіть вміст інструментом формату, наприклад csv.DictReader. Для надсилання set_input_files приймає шляхи чи об’єкти з іменем, MIME-типом і байтами. Полю multiple можна передати список.",
        "Avoid opening files from the user's real Downloads folder. Use fixture data and inspect the exact download object produced by the scenario.|Не читайте файлы из реальной папки Downloads пользователя. Используйте данные фикстуры и проверяйте конкретный объект загрузки из сценария.|Не читайте файли з реальної папки Downloads користувача. Використайте дані фікстури й перевірте конкретний об’єкт завантаження зі сценарію.",
        demo(`page.set_content('<input type="file" aria-label="Evidence">')
evidence = page.get_by_label("Evidence")
evidence.set_input_files({
    "name": "qa.txt", "mimeType": "text/plain", "buffer": b"test evidence",
})
assert evidence.evaluate("(input) => input.files[0].name") == "qa.txt"
assert evidence.evaluate("(input) => input.files[0].text()") == "test evidence"`)),
]
