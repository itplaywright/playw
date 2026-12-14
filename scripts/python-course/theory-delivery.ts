import { browserExample as demo, theory as t } from "./theory-unit"

export const deliveryTheory = [
    t("worker_count shard balance_tests shard_matrix",
        "A suite that runs twelve minutes on one worker may still take nearly twelve minutes on four if every slow case lands in the same shard. Parallelism needs both worker capacity and a useful distribution of work.|Набор, который идёт двенадцать минут на одном воркере, может идти почти столько же на четырёх, если все медленные проверки попали в одну группу. Для ускорения нужны ресурсы и грамотное распределение.|Набір, який триває дванадцять хвилин на одному воркері, може тривати майже стільки ж на чотирьох, якщо всі повільні перевірки потрапили до однієї групи. Для пришвидшення потрібні ресурси й правильний розподіл.",
        "Round-robin is simple and deterministic when costs are similar. When timings vary, greedy balancing places the longest remaining work on the worker with the lowest current load. Cap workers by CPUs, job limits and actual test count. A CI matrix should keep each browser and shard visible so missing combinations are detectable.|Распределение по кругу просто и предсказуемо при похожей длительности. Если длительности отличаются, назначайте самый длинный оставшийся тест наименее загруженному воркеру. Ограничьте воркеры ресурсами, лимитами CI и числом тестов. Матрица должна явно показывать каждый браузер и группу, чтобы пропуски были видны.|Розподіл по колу простий і передбачуваний за схожої тривалості. Якщо тривалості різняться, призначайте найдовший тест із решти найменш завантаженому воркеру. Обмежте воркери ресурсами, лімітами CI й кількістю тестів. Матриця має явно показувати кожен браузер і групу, щоб були видні пропуски.",
        "Check that each case is assigned exactly once per browser. Mixing a zero-based worker index with one-based CI shard numbers can skip the first group or create a nonexistent last group.|Проверьте, что каждый тест назначен одному воркеру в каждом браузере. Смешивание индексов воркеров с нуля и групп CI с единицы приводит к пропуску первой группы или лишней последней.|Перевірте, що кожен тест призначено одному воркеру в кожному браузері. Змішування індексів воркерів від нуля та груп CI від одиниці призводить до пропуску першої групи або зайвої останньої.",
        `jobs = ["login", "cart", "search", "invoice"]
named_lanes = {"west": [], "east": []}
for index, job in enumerate(jobs):
    lane = "west" if index % 2 == 0 else "east"
    named_lanes[lane].append(job)

assert named_lanes["west"] == ["login", "search"]
assert sorted(job for lane in named_lanes.values() for job in lane) == sorted(jobs)`),
    t("retry_outcome retry_delay",
        "A test that passes on retry is a signal worth keeping. Retries can handle a brief outage, but if the report only shows the last run, the team loses the evidence of instability.|Успех после повтора — важный сигнал. Повторы помогают пережить кратковременный сбой, но если отчёт показывает только последнюю попытку, команда теряет данные о нестабильности.|Успіх після повтору — важливий сигнал. Повтори допомагають пережити короткий збій, але якщо звіт показує лише останню спробу, команда втрачає дані про нестабільність.",
        "Track each attempt, then distinguish an immediate pass, a recovered failure and a final failure. Backoff increases the pause between retries to reduce repeated load. Cap both the delay and the number of attempts, and verify which conditions are allowed to retry. A retry policy is separate from the code that decides whether the scenario passed.|Храните каждую попытку и отличайте успех с первого раза, успех после ошибки и окончательное падение. Backoff увеличивает паузу, чтобы не создавать лишнюю нагрузку. Ограничьте задержку и число попыток, а также определите, какие ошибки допускают повтор. Политика повтора и результат теста — разные решения.|Зберігайте кожну спробу й відрізняйте успіх із першого разу, успіх після помилки та остаточне падіння. Backoff збільшує паузу, щоб не створювати зайвого навантаження. Обмежте затримку й кількість спроб, а також визначте, які помилки допускають повтор. Політика повтору й результат тесту — різні рішення.",
        "Do not retry an assertion just to turn a consistent failure green. Retain the failing attempt in the report and make the retry budget visible.|Не повторяйте проверку ради зелёного статуса при стабильной ошибке. Сохраняйте неудачную попытку в отчёте и явно показывайте бюджет повторов.|Не повторюйте перевірку заради зеленого статусу за стабільної помилки. Зберігайте невдалу спробу у звіті та явно показуйте бюджет повторів.",
        `attempts = [("temporary_error", 15), ("passed", 22)]
timings = [elapsed for _, elapsed in attempts]
had_recovery = attempts[0][0] != "passed" and attempts[-1][0] == "passed"

assert had_recovery
assert sum(timings) == 37`),
    t("should_run_ci ci_steps container_test_args run_steps codegen_args review_drafts",
        "A reliable pipeline makes the same decisions on every run. It declares when tests run, installs what they depend on, and records commands and artifacts so a developer can reproduce a failure. Generated scenarios are a starting point for review.|Надёжный пайплайн принимает одинаковые решения при каждом запуске. Он определяет, когда запускать тесты, устанавливает зависимости и сохраняет команды и артефакты для воспроизведения ошибки. Сгенерированные сценарии проходят ревью.|Надійний пайплайн приймає однакові рішення за кожного запуску. Він визначає, коли запускати тести, встановлює залежності й зберігає команди та артефакти для відтворення помилки. Згенеровані сценарії проходять рев’ю.",
        "Separate the trigger from the ordered workflow. A typical Playwright job installs Python dependencies, prepares browser binaries and then executes pytest. Container and CLI commands should be expressed as an argv list when invoked from code. Review generated tests for a meaningful selector, explicit test data and an assertion tied to the behavior.|Отделяйте триггер от порядка шагов. Типичное задание Playwright ставит зависимости Python, готовит браузеры и запускает pytest. Если команду контейнера или CLI вызывает код, удобно передать список argv. В сгенерированных тестах проверяйте осмысленные локаторы, явные данные и проверку нужного поведения.|Відокремлюйте тригер від порядку кроків. Типове завдання Playwright установлює залежності Python, готує браузери й запускає pytest. Якщо команду контейнера чи CLI викликає код, зручно передавати список argv. У згенерованих тестах перевіряйте змістовні локатори, явні дані й перевірку потрібної поведінки.",
        "A recorded click sequence without a check of the resulting state proves little. Give each workflow a business outcome and keep installation steps ahead of execution.|Запись кликов без проверки результата доказывает мало. Опишите бизнес-результат сценария и держите установку перед запуском.|Запис кліків без перевірки результату доводить мало. Опишіть бізнес-результат сценарію та тримайте встановлення перед запуском.",
        `job = [
    ["python", "-m", "pip", "install", "-r", "requirements.txt"],
    ["python", "-m", "playwright", "install", "chromium"],
    ["python", "-m", "pytest", "-m", "smoke"],
]
assert [step[2] for step in job] == ["pip", "playwright", "pytest"]
assert job[-1][-2:] == ["-m", "smoke"]`),
    t("cart_total place_order",
        "A shopping flow is more than one button click. Changing the cart must update the total, and placing the order must transition to a customer-visible confirmation. A test should connect the action to the outcome customers pay attention to.|Корзина — это больше, чем один клик. Изменение количества должно обновлять сумму, а оформление заказа — показывать подтверждение. Тест связывает действие с результатом, который важен покупателю.|Кошик — це більше, ніж один клік. Зміна кількості має оновити суму, а оформлення замовлення — показати підтвердження. Тест пов’язує дію з результатом, що важливий покупцеві.",
        "Use Arrange–Act–Assert. Set up a cart with controlled prices, change the quantity, then assert the exact total. In a completion scenario, verify that confirmation appears only after the intended action. For prices, prefer integer smallest units or Decimal rather than binary floating-point values.|Используйте Arrange–Act–Assert. Подготовьте корзину с известными ценами, измените количество и проверьте точную сумму. В финальном сценарии убедитесь, что подтверждение появляется после нужного действия. Для денег подходят целые копейки или Decimal вместо двоичных дробей.|Використовуйте Arrange–Act–Assert. Підготуйте кошик із відомими цінами, змініть кількість і перевірте точну суму. У фінальному сценарії переконайтеся, що підтвердження з’являється після потрібної дії. Для грошей підходять цілі копійки або Decimal замість двійкових дробів.",
        "Keep expected values independent of the code under test. Reading the displayed total and using it as the expectation can let a pricing bug pass.|Рассчитывайте ожидаемое значение независимо от проверяемого кода. Если использовать сумму с экрана в качестве ожидания, ошибка расчёта пройдёт незамеченной.|Обчислюйте очікуване значення незалежно від коду, що перевіряється. Якщо використати суму з екрана як очікування, помилка розрахунку залишиться непоміченою.",
        demo(`page.set_content("""
  <button onclick="document.querySelector('output').value='750'">Add one</button>
  <output aria-label="Total" role="status">500</output>
""")
total = page.get_by_role("status", name="Total")
expect(total).to_have_text("500")
page.get_by_role("button", name="Add one").click()
expect(total).to_have_text("750")`)),
    t("missing_alt",
        "A catalog image may be the only place where an item is described. A customer using a screen reader needs a text alternative for meaningful images, while purely decorative images should not add noise.|Изображение товара может быть единственным местом с описанием. Для скринридера важным изображениям нужна текстовая альтернатива, а декоративные изображения лучше не озвучивать.|Зображення товару може бути єдиним місцем з описом. Для скринридера важливим зображенням потрібна текстова альтернатива, а декоративні зображення краще не озвучувати.",
        "A quick DOM check can distinguish a missing alt attribute from an intentionally empty alt. List missing attributes so a reviewer knows where to look. Then use the context of the page to review whether descriptions communicate the relevant information.|Быстрая DOM-проверка отличает отсутствующий alt от намеренно пустого. Перечислите элементы без атрибута, чтобы их было легко найти. Затем по контексту страницы оцените, передают ли описания нужную информацию.|Швидка DOM-перевірка відрізняє відсутній alt від навмисно порожнього. Перелічіть елементи без атрибута, щоб їх було легко знайти. Потім за контекстом сторінки оцініть, чи описи передають потрібну інформацію.",
        "Attribute presence alone is not an accessibility audit. A nonempty value like 'image' may still fail to describe important content.|Наличие атрибута не заменяет аудит доступности. Непустое значение вроде 'image' всё ещё может не описывать важное содержимое.|Наявність атрибута не замінює аудит доступності. Непорожнє значення на кшталт 'image' усе ще може не описувати важливий вміст.",
        demo(`page.set_content('<img id="decor" alt=""><img id="chart" alt="Sales rose 8%">')
assert page.locator("#decor").get_attribute("alt") == ""
assert page.locator("#chart").get_attribute("alt") == "Sales rose 8%"`)),
    t("latency_percentile failed_thresholds",
        "An average can look healthy while a minority of users wait several seconds. A threshold check makes that tail visible and gives the team an agreed condition for blocking a release.|Среднее время может выглядеть хорошо, хотя часть пользователей ждёт несколько секунд. Пороговая проверка показывает эти медленные запросы и даёт команде согласованное условие для блокировки релиза.|Середній час може виглядати добре, хоча частина користувачів чекає кілька секунд. Порогова перевірка показує ці повільні запити й дає команді узгоджену умову для блокування релізу.",
        "A percentile summarizes a sorted sample. Specify the algorithm, such as nearest rank, before relying on exact comparisons. Check latency and error rate separately because either one can fail. Define how equality at the limit and an empty sample should behave before writing assertions.|Процентиль вычисляется из отсортированной выборки. Для точных проверок заранее определите метод, например ближайший ранг. Задержку и долю ошибок проверяйте отдельно: может нарушиться любая. До написания проверок определите поведение на границе и при пустой выборке.|Процентиль обчислюється з відсортованої вибірки. Для точних перевірок заздалегідь визначте метод, наприклад найближчий ранг. Затримку й частку помилок перевіряйте окремо: може порушитися будь-яка. До написання перевірок визначте поведінку на межі та за порожньої вибірки.",
        "Do not compare milliseconds with seconds or a percentage such as 1 with a fraction such as 0.01. Include the unit in the metric name or contract.|Не сравнивайте миллисекунды с секундами, а 1% — с числом 1, если метрика хранит долю 0.01. Укажите единицу в имени метрики или контракте.|Не порівнюйте мілісекунди із секундами, а 1% — із числом 1, якщо метрика зберігає частку 0.01. Укажіть одиницю в назві метрики чи контракті.",
        `durations_ms = [125, 130, 140, 800]
ordered = sorted(durations_ms)
assert sum(durations_ms) / len(durations_ms) < 400
assert ordered[-1] > 500  # A slow response is still present.`),
    t("stored_status frame_data",
        "A frontend can show a stale result while the database or message stream already contains the new state. Diagnose from a controlled read-only data source and compare the same entity across layers.|Интерфейс может показывать устаревший результат, хотя база или поток событий уже содержит новое состояние. Для диагностики сравнивайте одну сущность по контролируемому источнику только для чтения.|Інтерфейс може показувати застарілий результат, хоча база чи потік подій уже містить новий стан. Для діагностики порівнюйте одну сутність за контрольованим джерелом лише для читання.",
        "For a database read, pass parameters to the driver separately from SQL text. Handle a missing row explicitly. For a message stream, parse the provided JSON frames, filter by event type and preserve chronology. A database row and a message are separate evidence; correlate them by the test entity's ID.|Для чтения из базы передавайте параметры отдельно от SQL. Явно обрабатывайте отсутствие строки. Для потока сообщений разберите JSON-кадры, отберите нужный тип событий и сохраните порядок. Строка и сообщение — разные источники; связывайте их по ID тестовой сущности.|Для читання з бази передавайте параметри окремо від SQL. Явно обробляйте відсутність рядка. Для потоку повідомлень розберіть JSON-кадри, відберіть потрібний тип подій і збережіть порядок. Рядок і повідомлення — різні джерела; пов’язуйте їх за ID тестової сутності.",
        "Do not use the latest record without filtering by the test's identifier. Another parallel run can produce a newer but unrelated record.|Не берите последнюю запись без фильтра по ID теста. Другой параллельный запуск может создать более новую, но постороннюю запись.|Не беріть останній запис без фільтра за ID тесту. Інший паралельний запуск може створити новіший, але сторонній запис.",
        `import json

frame = '{"type": "delivery", "order": 42, "status": "ready"}'
event = json.loads(frame)
expected_order = 42
assert event["order"] == expected_order
assert event["status"] == "ready"`),
    t("enable_geo",
        "A delivery estimator may use the customer's location. A browser test should set test coordinates explicitly so the result does not depend on the machine running the suite.|Расчёт доставки может зависеть от местоположения клиента. В тесте задавайте координаты явно, чтобы результат не зависел от машины, где запущен набор.|Розрахунок доставки може залежати від місцезнаходження клієнта. У тесті задавайте координати явно, щоб результат не залежав від машини, де запущено набір.",
        "Configure both pieces: the context coordinates and permission for the intended origin. Navigate to a secure test origin and read the API value. An explicitly granted permission tests an accepted request; a separate fixture can test denial or unavailable location.|Настройте координаты контекста и разрешение для нужного origin. Откройте безопасный тестовый адрес и прочитайте результат API. Явно выданное разрешение проверяет успешный сценарий; отказ можно проверить отдельной фикстурой.|Налаштуйте координати контексту та дозвіл для потрібного origin. Відкрийте безпечну тестову адресу й прочитайте результат API. Явно виданий дозвіл перевіряє успішний сценарій; відмову можна перевірити окремою фікстурою.",
        "A geolocation failure may be a permission or origin problem even when coordinates are set. Query permission before blaming the location calculation.|Геолокация может не работать из-за разрешения или origin даже при верных координатах. Проверьте разрешение до диагностики расчётов.|Геолокація може не працювати через дозвіл чи origin навіть за правильних координат. Перевірте дозвіл до діагностики розрахунків.",
        demo(`origin = "https://geo.example.test"
page.route(origin + "/", lambda route: route.fulfill(body="fixture"))
page.context.grant_permissions(["geolocation"], origin=origin)
page.context.set_geolocation({"latitude": 50.45, "longitude": 30.52})
page.goto(origin + "/")

permission = page.evaluate("""async () =>
    (await navigator.permissions.query({name: "geolocation"})).state
""")
assert permission == "granted"`)),
]
