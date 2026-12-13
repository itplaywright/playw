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
    const checks = [
        t("Понятно, что случилось и в каком сценарии?", "Зрозуміло, що сталося й у якому сценарії?", "Is the scenario clear?"),
        t("Что именно должен сделать помощник?", "Що саме має зробити помічник?", "What should the assistant do?"),
        t("Какие данные подтвердят или опровергнут вывод?", "Які дані підтвердять або спростують висновок?", "What evidence could confirm or refute the claim?"),
        t("Как должен выглядеть ответ?", "Який вигляд має мати відповідь?", "What should the output look like?"),
    ]
    const example = [context, mission.ask + ".", format].join("\n\n")
    return { goal: goals[index], context, example, checks, format }
}
