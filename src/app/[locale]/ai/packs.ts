export function promptPacks(locale: string) {
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    return [
        {
            name: t("Требования", "Вимоги", "Requirements"),
            format: t("Сошлись на исходном требовании для каждого вывода. Отдельно перечисли вопросы владельцу продукта.", "Наведи вихідну вимогу для кожного висновку. Окремо переліч питання власнику продукту.", "Trace every conclusion to a requirement. List questions for the product owner separately."),
            tasks: [
                t("Найди две трактовки каждого неоднозначного условия. Для каждой подбери пример, на котором результат будет разным.", "Знайди два тлумачення кожної неоднозначної умови. Додай приклад, для якого результати відрізнятимуться.", "Find two interpretations of each ambiguous rule. Give an example where their outcomes differ."),
                t("Построй таблицу решений. Отметь невозможные сочетания и сведи остальные к минимальному набору тестов.", "Побудуй таблицю рішень. Познач неможливі комбінації та скороти решту до мінімального набору тестів.", "Build a decision table. Mark impossible combinations and reduce the rest to a minimal test set."),
                t("Нарисуй переходы состояний в Mermaid. Для каждого запрещённого перехода опиши, как убедиться, что данные не изменились.", "Намалюй переходи станів у Mermaid. Для кожного забороненого переходу опиши, як перевірити незмінність даних.", "Draw a Mermaid state diagram. For each forbidden transition show how to verify that data stays unchanged."),
                t("Преврати историю пользователя в Given/When/Then. Один сценарий должен опровергать правдоподобную ошибочную реализацию.", "Перетвори історію користувача на Given/When/Then. Один сценарій має виявляти правдоподібну хибну реалізацію.", "Convert the story into Given/When/Then. Include a scenario that disproves a plausible faulty implementation."),
                t("На регрессию есть 15 минут. Выбери три проверки по ущербу для клиента и объясни, какой риск останется.", "На регресію є 15 хвилин. Обери три перевірки за шкодою для клієнта та поясни залишковий ризик.", "You have 15 minutes for regression. Select three checks by user impact and explain the residual risk."),
            ],
        },
        {
            name: "Playwright",
            format: t("Покажи минимальный код и проверяемый результат. Не придумывай локаторы, пометь недостающую разметку.", "Покажи мінімальний код і результат для перевірки. Не вигадуй локатори, познач відсутню розмітку.", "Give minimal code and an observable outcome. Flag missing markup instead of inventing locators."),
            tasks: [
                t("Замени хрупкие CSS-цепочки локаторами по ролям. Докажи уникальность при появлении второго диалога.", "Заміни крихкі CSS-ланцюжки локаторами за ролями. Доведи унікальність за появи другого діалогу.", "Replace brittle CSS chains with role locators. Demonstrate uniqueness when a second dialog appears."),
                t("Напиши тест повторного клика по оплате при медленном ответе. Проверь число запросов и итоговое состояние заказа.", "Напиши тест повторного кліку оплати за повільної відповіді. Перевір кількість запитів і стан замовлення.", "Test a double click on payment with a slow response. Assert request count and final order state."),
                t("Перехвати загрузку CSV до клика. Проверь имя, заголовки, количество уникальных записей и очистку временного файла.", "Перехопи завантаження CSV до кліку. Перевір назву, заголовки, кількість унікальних записів і очищення файлу.", "Arm a CSV download wait before clicking. Assert filename, headers, unique record count and file cleanup."),
                t("Покажи сценарий для двух независимых контекстов браузера. Один пользователь меняет заказ, второй видит обновление.", "Покажи сценарій для двох незалежних контекстів браузера. Один користувач змінює замовлення, другий бачить оновлення.", "Use two independent browser contexts. One user edits an order and the other observes the change."),
                t("Проверь форму только клавиатурой. Проследи фокус после ошибки, открытия модального окна и Escape.", "Перевір форму лише клавіатурою. Простеж фокус після помилки, відкриття модального вікна й Escape.", "Test the form using only the keyboard. Trace focus after validation errors, modal open and Escape."),
            ],
        },
        {
            name: "API",
            format: t("Для каждого случая укажи запрос, ожидаемый статус, проверку тела и побочный эффект. Используй вымышленные данные.", "Для кожного випадку вкажи запит, очікуваний статус, перевірку тіла й побічний ефект. Використай вигадані дані.", "List request, expected status, body assertion and side effect per case. Use fictional data."),
            tasks: [
                t("Спроектируй контрактные проверки. Различи отсутствующее поле, null, пустую строку и неверный тип.", "Спроєктуй контрактні перевірки. Розрізни відсутнє поле, null, порожній рядок і хибний тип.", "Design contract checks for absent fields, nulls, empty strings and type mismatches."),
                t("Проверь повторную отправку одного заказа после потери ответа. Докажи, что в системе осталась ровно одна запись.", "Перевір повторне надсилання замовлення після втрати відповіді. Доведи, що в системі залишився один запис.", "Retry an order after a lost response. Prove exactly one record persists."),
                t("Составь тест курсорной пагинации при добавлении записи между страницами. Выяви пропуски и дубликаты.", "Склади тест курсорної пагінації з додаванням запису між сторінками. Вияви пропуски та дублікати.", "Test cursor pagination while inserting a record between pages. Detect gaps and duplicates."),
                t("Разбери асинхронную операцию с 202. Задай предел опроса, конечные состояния и диагностику зависания.", "Розбери асинхронну операцію з 202. Визнач межу опитування, кінцеві стани та діагностику зависання.", "Cover an asynchronous 202 flow with bounded polling, terminal states and stall diagnostics."),
                t("Сравни старую и новую JSON-схемы. Найди несовместимые изменения для клиента, который читает старый формат.", "Порівняй стару й нову JSON-схеми. Знайди несумісні зміни для клієнта старого формату.", "Compare old and new JSON schemas for breaking changes affecting a client using the old format."),
            ],
        },
        {
            name: t("Отладка", "Налагодження", "Debugging"),
            format: t("Раздели факты и гипотезы. Для каждой гипотезы назови опровергающий эксперимент. Начни с самого дешёвого.", "Розділи факти й гіпотези. Для кожної гіпотези назви експеримент для спростування. Почни з найдешевшого.", "Separate facts from hypotheses. Give one falsifying experiment per hypothesis, cheapest first."),
            tasks: [
                t("Восстанови хронологию сбоя по trace. Где впервые разошлись ожидаемое поведение и фактическое?", "Віднови хронологію збою за trace. Де вперше розійшлися очікувана та фактична поведінка?", "Reconstruct the trace timeline. Where does actual behaviour first diverge from expected behaviour?"),
                t("Сравни успешный локальный прогон и падение в CI. Изолируй различия часовых поясов, локали и окружения.", "Порівняй локальний успіх і збій у CI. Ізолюй відмінності часових поясів, локалі й оточення.", "Compare a local pass with a CI failure. Isolate timezone, locale and environment differences."),
                t("Тест падает только в группе. Предложи порядок запусков для поиска загрязнения общих данных.", "Тест падає лише в групі. Запропонуй порядок запусків для пошуку забруднення спільних даних.", "A test fails only in a suite. Propose a run sequence that isolates shared-state pollution."),
                t("Воспроизведи гонку ответов поиска управляемыми задержками. Не используй фиксированные паузы теста.", "Відтвори гонку відповідей пошуку керованими затримками. Не використовуй фіксовані паузи тесту.", "Reproduce an out-of-order search response using controlled network delays without fixed test sleeps."),
                t("Сократи падающий тест до минимального примера. Перечисли удалённые шаги и объясни, как сохранить исходный сбой.", "Скороти тест до мінімального прикладу. Переліч видалені кроки й поясни, як зберегти вихідний збій.", "Minimize the failing test. List removed steps and explain how to preserve the original failure."),
            ],
        },
        {
            name: "Code Review",
            format: t("Дай замечания по строкам с приоритетом и минимальный diff. Для исправления предложи проверку до и после.", "Дай зауваження за рядками з пріоритетом і мінімальний diff. Для виправлення запропонуй перевірку до та після.", "Prioritize findings by line and show a minimal diff. Give a before-and-after check for the fix."),
            tasks: [
                t("Найди ложноположительные тесты. Какую поломку можно внести в продукт, чтобы тест остался зелёным?", "Знайди хибнопозитивні тести. Яку несправність можна внести в продукт, щоб тест лишився зеленим?", "Find false positives. What product mutation would leave the test green?"),
                t("Проверь код, написанный AI, на выдуманные методы и смешение синтаксиса разных языков. Отметь всё, что требует сверки с версией.", "Перевір код AI на вигадані методи та змішаний синтаксис мов. Познач усе, що потребує звірки з версією.", "Audit AI code for invented methods and mixed language bindings. Flag any version-dependent claims."),
                t("Раздели Page Object и тест. Оставь в тесте бизнес-намерение и убери дублирование локаторов без лишних абстракций.", "Розділи Page Object і тест. Залиш у тесті бізнес-намір і прибери повторення локаторів без зайвих абстракцій.", "Separate Page Object from test. Keep business intent visible and remove duplicated locators without extra abstractions."),
                t("Найди ожидания, которые могут завершиться до обновления интерфейса. Замени их наблюдаемыми условиями.", "Знайди очікування, що можуть завершитися до оновлення інтерфейсу. Заміни їх спостережуваними умовами.", "Find waits that finish before the UI updates. Replace them with observable conditions."),
                t("Проверь, очищаются ли фикстуры при падении на каждом шаге. Укажи, какие данные останутся следующему тесту.", "Перевір очищення фікстур за збою на кожному кроці. Покажи, які дані залишаться наступному тесту.", "Check fixture teardown when each step fails. Identify data leaking into the next test."),
            ],
        },
        {
            name: "SQL",
            format: t("Используй только SELECT по указанной схеме. Дай мини-набор входных строк и ожидаемую таблицу. Уточни диалект, если он неизвестен.", "Використовуй лише SELECT за вказаною схемою. Дай вхідні рядки й очікувану таблицю. Уточни діалект, якщо він невідомий.", "Use only SELECT against the supplied schema. Give tiny input fixtures and expected rows. Ask for the SQL dialect if unknown."),
            tasks: [
                t("Найди заказы с несколькими завершёнными списаниями, исключив повторные события одного платежа.", "Знайди замовлення з кількома завершеними списаннями, виключивши повторні події одного платежу.", "Find orders with multiple settled charges while excluding repeated events for a single payment."),
                t("Сверь сумму строк заказа с оплаченной суммой с учётом скидки и возвратов. Исключи умножение строк при JOIN.", "Звір суму рядків замовлення зі сплаченою сумою з урахуванням знижки й повернень. Уникай множення рядків у JOIN.", "Reconcile order lines with payments after discounts and refunds. Avoid JOIN fan-out."),
                t("Найди клиентов без заказов за последние 30 дней. Проверь граничную дату и клиентов без истории.", "Знайди клієнтів без замовлень за останні 30 днів. Перевір граничну дату й клієнтів без історії.", "Find customers with no orders in 30 days. Cover the cutoff and customers with no history."),
                t("Выбери последнее событие каждого пользователя. Предусмотри два события с одинаковой отметкой времени.", "Обери останню подію кожного користувача. Врахуй дві події з однаковим часом.", "Select the latest event per user. Handle ties on timestamp deterministically."),
                t("Выяви расхождения между отчётом и исходными данными на границе суток в разных часовых поясах.", "Вияви розбіжності звіту й вихідних даних на межі доби в різних часових поясах.", "Locate report discrepancies at day boundaries across time zones."),
            ],
        },
        {
            name: "CI/CD",
            format: t("Верни план действий, критерий успеха и условие остановки. Отметь, какие выводы нельзя подтвердить по логам.", "Поверни план дій, критерій успіху й умову зупинки. Познач висновки, які не підтверджено логами.", "Return an action plan, success criterion and stop condition. Flag claims unsupported by logs."),
            tasks: [
                t("Раздели набор тестов на четыре параллельные группы по времени выполнения, сохранив зависимости. Оцени узкое место.", "Розподіли тести на чотири паралельні групи за часом виконання, зберігши залежності. Оціни вузьке місце.", "Balance four test shards by runtime while preserving dependencies. Estimate the bottleneck."),
                t("Подготовь GitHub Actions для запуска smoke-тестов на PR. Сохраняй обезличенные артефакты только при сбое.", "Підготуй GitHub Actions для smoke-тестів на PR. Зберігай знеособлені артефакти лише в разі збою.", "Draft GitHub Actions for PR smoke tests. Retain sanitized artifacts only on failure."),
                t("Рассчитай долю нестабильных тестов по первым попыткам и повторам. Не смешивай пропуски с успехом.", "Обчисли частку нестабільних тестів за першими спробами й повторами. Не змішуй пропуски з успіхом.", "Compute flakiness from first runs and retries. Keep skips separate from passes."),
                t("Оцени готовность релиза по обязательным проверкам именно этой сборки. Укажи ID доказательств и основания для отката.", "Оціни готовність релізу за перевірками саме цієї збірки. Вкажи ID доказів і підстави для відкату.", "Evaluate this build against mandatory release checks. Cite evidence IDs and rollback triggers."),
                t("Составь план проверки после выкладки по первым пяти минутам. Отдели безвредные smoke-проверки от действий с побочными эффектами.", "Склади план перевірки перших п’яти хвилин після релізу. Відокрем безпечні smoke-перевірки від дій із побічними ефектами.", "Plan the first five minutes of post-release checks. Separate read-only smoke checks from actions with side effects."),
            ],
        },
        {
            name: t("Работа в команде", "Робота в команді", "Teamwork"),
            format: t("Пиши кратко. Используй конкретный пример из контекста, не приписывай мне опыт и метрики.", "Пиши стисло. Використай конкретний приклад із контексту, не вигадуй мій досвід і метрики.", "Be concise. Use an example from my context and never invent experience or metrics."),
            tasks: [
                t("Составь баг-репорт для Jira. Отдели воспроизводимые шаги от предположений и обоснуй серьёзность влиянием на клиента.", "Склади баг-репорт для Jira. Відокрем відтворювані кроки від припущень і поясни серйозність впливом на клієнта.", "Write a Jira bug report. Separate reproducing steps from assumptions and justify severity by customer impact."),
                t("Проведи интервью по этому коду. Задавай по одному вопросу, жди ответа и усложняй следующий вопрос на основе ошибки.", "Проведи співбесіду за цим кодом. Став по одному питанню, чекай відповіді та ускладнюй наступне питання з огляду на помилку.", "Interview me on this code. Ask one question at a time, wait for my answer and adapt the next question to a mistake."),
                t("Сыграй разработчика, который не может повторить баг. Запроси одно недостающее доказательство и дождись моего ответа.", "Зіграй розробника, який не може відтворити баг. Запитай один відсутній доказ і дочекайся моєї відповіді.", "Play a developer who cannot reproduce the issue. Request one missing piece of evidence and wait for my reply."),
                t("Напиши два сообщения об одном инциденте. Первое для инженеров с хронологией, второе для менеджера с риском и следующим шагом.", "Напиши два повідомлення про інцидент. Перше для інженерів із хронологією, друге для менеджера з ризиком і наступним кроком.", "Write an engineering timeline and a separate manager update with the risk and next step."),
                t("Проведи разбор пропущенного дефекта без поиска виноватых. Предложи одно изменение процесса и способ проверить его пользу через месяц.", "Розбери пропущений дефект без пошуку винних. Запропонуй одну зміну процесу та спосіб оцінити її за місяць.", "Run a blameless review of an escaped bug. Propose one process change and a way to measure it after a month."),
            ],
        },
    ]
}
