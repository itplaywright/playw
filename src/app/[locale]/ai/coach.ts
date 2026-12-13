import type { missionsFor } from "./missions"

export function promptLesson(locale: string, mission: ReturnType<typeof missionsFor>[number], index: number) {
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const goals = [
        t("Отличать действия пользователя от финансовых операций.", "Відрізняти дії користувача від фінансових операцій.", "Distinguish user actions from actual financial transactions."),
        t("Проверять, заметит ли тест исчезновение элемента.", "Перевіряти, чи помітить тест зникнення елемента.", "Check whether a test detects a missing element."),
        t("Подбирать данные, которые выявляют ошибку на границе.", "Добирати дані, що виявляють помилку на межі.", "Choose inputs that expose a boundary defect."),
        t("Описывать нужную кнопку независимо от её позиции.", "Описувати потрібну кнопку незалежно від позиції.", "Identify a button independently of its position."),
        t("Разделять таймаут интерфейса и сбой сервера.", "Розрізняти таймаут інтерфейсу й збій сервера.", "Distinguish a UI timeout from a server failure."),
        t("Восстанавливать порядок событий по времени.", "Відновлювати порядок подій за часом.", "Reconstruct the sequence of events from timestamps."),
        t("Выявлять конфликт параллельных тестов.", "Виявляти конфлікт паралельних тестів.", "Identify interference between parallel tests."),
        t("Находить шаг, на котором меняется сумма.", "Знаходити крок, на якому змінюється сума.", "Find the calculation step that changes a total."),
        t("Отличать обработанный запрос от выполненного заказа.", "Відрізняти оброблений запит від виконаного замовлення.", "Distinguish a handled request from a completed order."),
        t("Описывать правило, которое действует в любую дату.", "Описувати правило, яке діє за будь-якої дати.", "Specify an invariant that holds across dates."),
        t("Доказывать полноту выгрузки с нескольких страниц.", "Доводити повноту вивантаження з кількох сторінок.", "Prove a multi-page export is complete."),
        t("Проверять состояние данных после отмены.", "Перевіряти стан даних після скасування.", "Check persisted state after cancellation."),
        t("Проверять предложенный AI метод по установленной версии.", "Звіряти метод від AI зі встановленою версією.", "Verify an AI-suggested method against the installed version."),
        t("Готовить безопасный пример для разбора ошибки.", "Готувати безпечний приклад для розбору помилки.", "Prepare a sanitized example for debugging."),
        t("Проверять перевод с учётом выбранного языка.", "Перевіряти переклад з урахуванням обраної мови.", "Validate a label against the selected locale."),
        t("Проектировать локатор для адаптивного меню.", "Проєктувати локатор для адаптивного меню.", "Design a locator for responsive navigation."),
        t("Проверять срок доставки асинхронного сообщения.", "Перевіряти строк доставки асинхронного повідомлення.", "Check the deadline for asynchronous delivery."),
        t("Проверять сортировку по второму ключу.", "Перевіряти сортування за другим ключем.", "Test a secondary sort key."),
        t("Воспроизводить перезапись результата устаревшим ответом.", "Відтворювати перезапис результату застарілою відповіддю.", "Reproduce a stale response overwriting a newer result."),
        t("Обосновывать решение о релизе результатами конкретной сборки.", "Обґрунтовувати рішення про реліз результатами конкретної збірки.", "Make a release decision using evidence from the target build."),
    ]
    const source = mission.challenge?.kind === "code" ? mission.challenge.items.join("\n") : mission.evidence
    const format = mission.challenge?.kind === "code"
        ? t("Укажи строку, предложи минимальную правку и тест, который покажет разницу.", "Вкажи рядок, запропонуй мінімальну правку й тест, що покаже різницю.", "Identify the line, suggest a minimal fix and give a test that demonstrates the difference.")
        : t("Верни таблицу «наблюдение → вывод → как проверить». Отметь, каких данных не хватает.", "Поверни таблицю «спостереження → висновок → як перевірити». Познач, яких даних бракує.", "Return an observation → conclusion → verification table. Identify any missing evidence.")
    const context = t("Задача", "Завдання", "Case") + " — " + mission.title + ".\n" + source
    const code = Boolean(mission.lesson.patch)
    const demoRequest = code
        ? format
        : t("Разбери данные в таблице «факт → вывод → следующая проверка».", "Розбери дані в таблиці «факт → висновок → наступна перевірка».", "Analyze this case in a fact → inference → next check table.")
    const blocks = [
        {
            name: t("Контекст", "Контекст", "Context"),
            options: [source, mission.lesson.input],
            reason: t("Сверь входные данные с текущей задачей. В учебном примере другой запуск.", "Звір вхідні дані з поточним завданням. У навчальному прикладі інший запуск.", "Check the current task data. The worked example uses a different run."),
        },
        {
            name: t("Действие", "Дія", "Action"),
            options: [mission.ask, mission.trap],
            reason: mission.sim.focused,
        },
        {
            name: t("Доказательства", "Докази", "Evidence"),
            options: mission.lesson.basis,
            reason: mission.lesson.theory,
        },
        {
            name: t("Формат ответа", "Формат відповіді", "Response format"),
            options: [format, code
                ? t("Опиши назначение каждой строки и предложи более понятные имена.", "Опиши призначення кожного рядка й запропонуй зрозуміліші назви.", "Describe each line and suggest clearer names.")
                : t("Дай краткое резюме и укажи вероятность успеха в процентах.", "Дай стислий підсумок і вкажи ймовірність успіху у відсотках.", "Summarize the case and estimate a percentage chance of success.")],
            reason: code
                ? t("Попроси изменение, которое можно проверить повторным запуском.", "Запроси зміну, яку можна перевірити повторним запуском.", "Request a change that a second run can verify.")
                : t("Свяжи вывод с фактом и способом его проверить. Процент уверенности не даёт такой связи.", "Пов’яжи висновок із фактом і способом його перевірки. Відсоток упевненості цього не дає.", "Connect each inference to a fact and a verification step. Confidence alone cannot do that."),
        },
    ]
    return { goal: goals[index], context, demoRequest, blocks }
}

export function validCriterion(text: string) {
    const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
    return new Set(words).size >= 3 && words.some(word => /\p{L}{2}/u.test(word))
}

export function attemptPoints(prompt: number, practice: boolean, audit: boolean) {
    return prompt + (practice ? 30 : 0) + (audit ? 30 : 0)
}

export function restoreScore(value: unknown) {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 100) return undefined
    // v1 stored the number of completed halves. New scores are multiples of ten.
    if (value <= 2) return value * 50
    return value % 10 === 0 ? value : undefined
}
