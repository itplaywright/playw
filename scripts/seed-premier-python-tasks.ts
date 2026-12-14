import { createConnection, type RowDataPacket } from "mysql2/promise"

const boardId = 4
const tasks = [
    {
        "old": "[Python] API: Контракт пошуку подій (/api/events)",
        "title": "[Python] UI: Календар подій",
        "titleRu": "[Python] UI: Календарь событий",
        "titleEn": "[Python] UI: Event calendar",
        "description": "Відвідувач хоче відкрити повний календар із головної сторінки.",
        "descriptionRu": "Посетитель хочет открыть полный календарь с главной страницы.",
        "descriptionEn": "A visitor needs the full calendar from the homepage."
    },
    {
        "old": "[Python] E2E: Реєстрація учасника",
        "title": "[Python] UI: Сторінка події",
        "titleRu": "[Python] UI: Страница события",
        "titleEn": "[Python] UI: Event details",
        "description": "Учасник відкриває картку, щоб звірити назву події й переглянути умови участі.",
        "descriptionRu": "Участник открывает карточку, чтобы сверить событие и посмотреть условия участия.",
        "descriptionEn": "Visitors need to confirm they opened the intended event and find participation details."
    },
    {
        "old": "[Python] E2E: Кошик та промокод",
        "title": "[Python] UI: Рейтинги подій",
        "titleRu": "[Python] UI: Рейтинги событий",
        "titleEn": "[Python] UI: Event ratings",
        "description": "Відвідувач має знайти рейтинги й повернутися до каталогу.",
        "descriptionRu": "Посетитель хочет найти рейтинги со страницы календаря или с главной.",
        "descriptionEn": "Visitors need to open public ratings and return to the event catalog."
    },
    {
        "old": "[Python] E2E: Квиток і завантаження квитанції",
        "title": "[Python] UI: Політика конфіденційності",
        "titleRu": "[Python] UI: Политика конфиденциальности",
        "titleEn": "[Python] UI: Privacy policy",
        "description": "Відвідувачу потрібна політика конфіденційності перед передаванням особистих даних.",
        "descriptionRu": "Посетителю нужна политика конфиденциальности перед передачей личных данных.",
        "descriptionEn": "Visitors need the privacy policy before providing personal information."
    }
]

const proTasks = [
    {
        "title": "[Python] PRO: Картки двох різних подій",
        "titleRu": "[Python] PRO: Карточки двух разных событий",
        "titleEn": "[Python] PRO: Two distinct event cards",
        "description": "Мета та критерії приймання\nУ Upcoming Events виберіть дві видимі картки з різними посиланнями /event/. Для кожної запам’ятайте назву й адресу, відкрийте сторінку та перевірте шлях і видиму назву. Між сценаріями повертайтеся до каталогу.\n\nЩо здати\nТести pytest-playwright, результат запуску й короткий опис сценаріїв для рев’ю. Використовуйте публічний UI Premier Online та автоматичні очікування Playwright.",
        "descriptionRu": "Цель и критерии приёмки\nВ Upcoming Events выберите две видимые карточки с разными ссылками /event/. Для каждой запомните заголовок и адрес, откройте ссылку и проверьте путь и видимое название события. Вернитесь к каталогу между сценариями. Тест должен заметить ситуацию, когда обе карточки открывают одну страницу.\n\nЧто сдать\nТесты pytest-playwright, результат прогона и краткое описание сценариев для ревью. Используйте публичный UI Premier Online и автоматические ожидания Playwright.",
        "descriptionEn": "Goal and acceptance criteria\nSelect two visible Upcoming Events cards with distinct /event/ links. For each, record the title and URL, open the page, and verify both the path and visible title. Return to the catalog between checks.\n\nDeliverable\nSubmit the pytest-playwright tests, run results, and a short scenario summary for review. Use the public Premier Online UI and auto-retrying assertions."
    },
    {
        "title": "[Python] PRO: Публічні документи у футері",
        "titleRu": "[Python] PRO: Публичные документы в подвале",
        "titleEn": "[Python] PRO: Public documents in the footer",
        "description": "Мета та критерії приймання\nПараметризуйте перевірку Privacy Policy, Cookies, Terms & Conditions і Terms of Use. Зчитайте href із підвалу й перевірте відповідно /legal/privacy, /legal/cookies, /legal/terms-participant та /legal/terms-of-service. Відкрийте кожен документ в окремій вкладці та перевірте, що головна залишається відкритою.\n\nЩо здати\nТести pytest-playwright, результат запуску й короткий опис сценаріїв для рев’ю. Використовуйте публічний UI Premier Online та автоматичні очікування Playwright.",
        "descriptionRu": "Цель и критерии приёмки\nПараметризуйте проверку ссылок Privacy Policy, Cookies, Terms & Conditions и Terms of Use. Для каждой возьмите href из подвала, сверьте соответственно /legal/privacy, /legal/cookies, /legal/terms-participant, /legal/terms-of-service и откройте документ в отдельной вкладке. Проверьте успешную навигацию по нужному адресу и что главная осталась открыта.\n\nЧто сдать\nТесты pytest-playwright, результат прогона и краткое описание сценариев для ревью. Используйте публичный UI Premier Online и автоматические ожидания Playwright.",
        "descriptionEn": "Goal and acceptance criteria\nParameterize Privacy Policy, Cookies, Terms & Conditions, and Terms of Use. Read each footer href and match /legal/privacy, /legal/cookies, /legal/terms-participant, and /legal/terms-of-service respectively. Open each in a separate page, verify successful navigation, and keep the home page open.\n\nDeliverable\nSubmit the pytest-playwright tests, run results, and a short scenario summary for review. Use the public Premier Online UI and auto-retrying assertions."
    },
    {
        "title": "[Python] PRO: Картка події на мобільному",
        "titleRu": "[Python] PRO: Карточка события на мобильном",
        "titleEn": "[Python] PRO: Event card on mobile",
        "description": "Мета та критерії приймання\nВідкрийте головну при ширині 390 px. У Upcoming Events перейдіть за посиланням видимої картки й звірте назву події. Перевірте доступність Event Information після прокручування. Повторіть при 1280 px із тими самими перевірками.\n\nЩо здати\nТести pytest-playwright, результат запуску й короткий опис сценаріїв для рев’ю. Використовуйте публічний UI Premier Online та автоматичні очікування Playwright.",
        "descriptionRu": "Цель и критерии приёмки\nОткройте главную с шириной 390 px. Из Upcoming Events перейдите по ссылке видимой карточки и сравните её название с видимым названием на странице события. Проверьте, что Event Information доступен после прокрутки. Повторите сценарий при 1280 px, используя один набор проверок.\n\nЧто сдать\nТесты pytest-playwright, результат прогона и краткое описание сценариев для ревью. Используйте публичный UI Premier Online и автоматические ожидания Playwright.",
        "descriptionEn": "Goal and acceptance criteria\nAt 390 px, open a visible Upcoming Events card and compare its title with the visible event title. Verify Event Information can be reached by scrolling. Repeat at 1280 px using the same assertions.\n\nDeliverable\nSubmit the pytest-playwright tests, run results, and a short scenario summary for review. Use the public Premier Online UI and auto-retrying assertions."
    },
    {
        "title": "[Python] PRO: Історія переходів",
        "titleRu": "[Python] PRO: История переходов",
        "titleEn": "[Python] PRO: Navigation history",
        "description": "Мета та критерії приймання\nУ гостьовому браузері шириною 1280 px пройдіть головна → Events → Ratings. Поверніться двічі назад і раз уперед. На кожному кроці звірте шлях і заголовок: Upcoming Events, Events Calendar або Event Ratings.\n\nЩо здати\nТести pytest-playwright, результат запуску й короткий опис сценаріїв для рев’ю. Використовуйте публічний UI Premier Online та автоматичні очікування Playwright.",
        "descriptionRu": "Цель и критерии приёмки\nВ гостевом браузере шириной 1280 px пройдите главная → Events → Ratings. Затем дважды вернитесь назад и один раз перейдите вперёд. На каждом шаге проверьте путь и соответствующий заголовок: Upcoming Events, Events Calendar или Event Ratings.\n\nЧто сдать\nТесты pytest-playwright, результат прогона и краткое описание сценариев для ревью. Используйте публичный UI Premier Online и автоматические ожидания Playwright.",
        "descriptionEn": "Goal and acceptance criteria\nAt 1280 px as a guest, navigate Home → Events → Ratings. Go back twice and forward once. Assert the path and corresponding heading at each step: Upcoming Events, Events Calendar, or Event Ratings.\n\nDeliverable\nSubmit the pytest-playwright tests, run results, and a short scenario summary for review. Use the public Premier Online UI and auto-retrying assertions."
    },
    {
        "title": "[Python] PRO: Календар за прямим посиланням",
        "titleRu": "[Python] PRO: Календарь по прямой ссылке",
        "titleEn": "[Python] PRO: Direct calendar entry",
        "description": "Мета та критерії приймання\nУ новому контексті відкрийте /calendar напряму при ширині 1280 px. Звірте Events Calendar і поле Search by Event Name or Organiser. Перезавантажте сторінку та повторіть перевірки. Порівняйте з переходом через Events із головної в другому чистому контексті.\n\nЩо здати\nТести pytest-playwright, результат запуску й короткий опис сценаріїв для рев’ю. Використовуйте публічний UI Premier Online та автоматичні очікування Playwright.",
        "descriptionRu": "Цель и критерии приёмки\nВ новом контексте откройте /calendar напрямую при ширине 1280 px. Проверьте Events Calendar и видимость поля Search by Event Name or Organiser. Перезагрузите страницу и повторите проверки. Сопоставьте эти результаты с календарём, открытым через Events с главной, во втором чистом контексте.\n\nЧто сдать\nТесты pytest-playwright, результат прогона и краткое описание сценариев для ревью. Используйте публичный UI Premier Online и автоматические ожидания Playwright.",
        "descriptionEn": "Goal and acceptance criteria\nIn a fresh context at 1280 px, open /calendar directly. Check Events Calendar and the Search by Event Name or Organiser field, then reload and repeat. Compare with a separate clean context that opens the calendar through the Events link.\n\nDeliverable\nSubmit the pytest-playwright tests, run results, and a short scenario summary for review. Use the public Premier Online UI and auto-retrying assertions."
    },
    {
        "title": "[Python] PRO: Регресійний набір і звіт pytest",
        "titleRu": "[Python] PRO: Регрессионный набор и отчёт pytest",
        "titleEn": "[Python] PRO: Regression suite and pytest report",
        "description": "Мета та критерії приймання\nЗберіть три незалежні smoke-тести для головної, календаря й рейтингів. На кожній сторінці звірте URL і заголовок: Upcoming Events, Events Calendar, Event Ratings. Винесіть адресу сайту в одну фікстуру. Запустіть набір двічі та збережіть JUnit-звіт через pytest --junitxml=report.xml.\n\nЩо здати\nТести pytest-playwright, результат запуску й короткий опис сценаріїв для рев’ю. Використовуйте публічний UI Premier Online та автоматичні очікування Playwright.",
        "descriptionRu": "Цель и критерии приёмки\nСоберите три независимых smoke-теста для главной, календаря и рейтингов. На каждой странице проверяйте URL и заголовок: Upcoming Events, Events Calendar и Event Ratings. Вынесите адрес сайта в одну фикстуру. Запустите набор дважды и сохраните JUnit-отчёт через pytest --junitxml=report.xml.\n\nЧто сдать\nТесты pytest-playwright, результат прогона и краткое описание сценариев для ревью. Используйте публичный UI Premier Online и автоматические ожидания Playwright.",
        "descriptionEn": "Goal and acceptance criteria\nCreate independent smoke tests for the homepage, calendar, and ratings. Assert the URL and headings Upcoming Events, Events Calendar, and Event Ratings. Centralize the site URL in one fixture, run twice, and export a JUnit report with pytest --junitxml=report.xml.\n\nDeliverable\nSubmit the pytest-playwright tests, run results, and a short scenario summary for review. Use the public Premier Online UI and auto-retrying assertions."
    }
]

async function main() {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required")
    const db = await createConnection(process.env.DATABASE_URL)
    try {
        await db.beginTransaction()
        const [boards] = await db.execute<RowDataPacket[]>(
            "SELECT title FROM project_boards WHERE id = ? FOR UPDATE", [boardId]
        )
        if (!boards[0] || !/^Premier Online.*Спортив/i.test(boards[0].title)) {
            throw new Error("Board 4 is not the Premier Online sports events board")
        }

        const [columns] = await db.execute<RowDataPacket[]>(
            "SELECT id FROM project_columns WHERE board_id = ? ORDER BY `order`, id LIMIT 1", [boardId]
        )
        if (!columns[0]) throw new Error("The board has no task columns")

        let inserted = 0
        let updated = 0
        for (const task of tasks) {
            const [existing] = await db.execute<RowDataPacket[]>(
                "SELECT id FROM project_tasks WHERE board_id = ? AND title = ?", [boardId, task.title]
            )
            if (existing.length) continue
            const [legacy] = await db.execute<RowDataPacket[]>(
                "SELECT id FROM project_tasks WHERE board_id = ? AND title = ? AND creator_id IS NULL AND target_role_ids = 'all'", [boardId, task.old]
            )
            if (legacy.length > 1) throw new Error("Duplicate legacy cards: " + task.old)
            if (legacy[0]) {
                await db.execute(
                    "UPDATE project_tasks SET title = ?, title_ru = ?, title_en = ?, description = ?, description_ru = ?, description_en = ? WHERE id = ?",
                    [task.title, task.titleRu, task.titleEn, task.description, task.descriptionRu, task.descriptionEn, legacy[0].id]
                )
                updated++
                continue
            }
            await db.execute(
                `INSERT INTO project_tasks
                    (board_id, column_id, title, title_ru, title_en, description, description_ru, description_en, status, target_role_ids)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'todo', 'all')`,
                [boardId, columns[0].id, task.title, task.titleRu, task.titleEn, task.description, task.descriptionRu, task.descriptionEn]
            )
            inserted++
        }
        const [proRoles] = await db.execute<RowDataPacket[]>(
            "SELECT r.id FROM roles r JOIN project_board_roles b ON b.role_id = r.id WHERE b.board_id = ? AND (LOWER(r.name) = 'pro' OR LOWER(r.name) LIKE 'pro %') ORDER BY r.id",
            [boardId]
        )
        if (!proRoles.length) throw new Error("No PRO role assigned to the Premier Online board")
        const targetRoleIds = proRoles.map(role => role.id).join(",")
        for (const task of proTasks) {
            const [existing] = await db.execute<RowDataPacket[]>(
                "SELECT id FROM project_tasks WHERE board_id = ? AND title = ?", [boardId, task.title]
            )
            if (existing.length) continue
            await db.execute(
                `INSERT INTO project_tasks
                    (board_id, column_id, title, title_ru, title_en, description, description_ru, description_en, status, target_role_ids)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'todo', ?)`,
                [boardId, columns[0].id, task.title, task.titleRu, task.titleEn, task.description, task.descriptionRu, task.descriptionEn, targetRoleIds]
            )
            inserted++
        }
        await db.commit()

        const [sharedTasks] = await db.execute<RowDataPacket[]>(
            "SELECT id, title_ru FROM project_tasks WHERE board_id = ? AND title LIKE '[Python]%' AND target_role_ids = 'all' ORDER BY id", [boardId]
        )
        const [proCards] = await db.execute<RowDataPacket[]>(
            "SELECT id, title_ru, target_role_ids FROM project_tasks WHERE board_id = ? AND title LIKE '[Python] PRO:%' ORDER BY id", [boardId]
        )
        console.log(JSON.stringify({ boardId, inserted, updated, sharedTasks, proCards }))
    } catch (error) {
        await db.rollback()
        throw error
    } finally {
        await db.end()
    }
}

main().catch(error => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
})
