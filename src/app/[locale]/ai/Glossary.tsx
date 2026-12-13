"use client"

import { useLocale } from "next-intl"
import { BookOpen } from "lucide-react"

export function Glossary({ terms }: { terms: string[] }) {
    const locale = useLocale()
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const dictionary: Record<string, string> = {
        ledger: t("Журнал денежных операций. В нём ищут платежи по заказу и ID.", "Журнал грошових операцій. У ньому шукають платежі за замовленням та ID.", "A transaction ledger records payments by order and transaction ID."),
        settled: t("В этих задачах банк завершил списание.", "У цих задачах банк завершив списання.", "In these exercises, the bank completed the charge."),
        retry: t("Повтор операции после сбоя или задержки.", "Повтор операції після збою або затримки.", "Another attempt after a failure or delay."),
        assertions: t("Проверки, сравнивающие фактический результат с ожидаемым. Несовпадение приводит к падению теста.", "Перевірки, що порівнюють результат з очікуваним. Розбіжність призводить до падіння тесту.", "Checks comparing actual and expected results. A mismatch fails the test."),
        mutation: t("Намеренное изменение поведения приложения, чтобы убедиться, что тест заметит дефект.", "Навмисна зміна поведінки застосунку, щоб перевірити, чи тест виявить дефект.", "A deliberate change in behaviour used to see whether a test catches a defect."),
        toast: t("Короткое всплывающее уведомление.", "Коротке спливне сповіщення.", "A short-lived notification."),
        qty: t("Количество единиц товара.", "Кількість одиниць товару.", "Quantity of an item."),
        UI: t("Интерфейс, который видит пользователь.", "Інтерфейс, який бачить користувач.", "The interface a user sees."),
        DOM: t("Дерево элементов страницы, включая скрытые.", "Дерево елементів сторінки, зокрема прихованих.", "The tree of page elements, including hidden ones."),
        locator: t("Правило поиска элемента в Playwright.", "Правило пошуку елемента в Playwright.", "A Playwright rule for finding an element."),
        role: t("Назначение элемента для средств доступности, например button.", "Призначення елемента для засобів доступності, наприклад button.", "An accessible function of an element, such as button."),
        trace: t("Запись действий, сетевых запросов и состояний страницы во время теста.", "Запис дій, мережевих запитів і станів сторінки під час тесту.", "A recording of actions, network requests and page states during a test."),
        CI: t("Автоматический запуск сборок и проверок при изменении кода.", "Автоматичний запуск збірок і перевірок після зміни коду.", "Continuous integration runs builds and checks after code changes."),
        p95: t("Значение, которое не превышают 95% измерений.", "Значення, якого не перевищують 95% вимірювань.", "A value at or below which 95% of measurements fall."),
        listener: t("Обработчик, который ждёт событие, например ответ сервера.", "Обробник, який чекає на подію, наприклад відповідь сервера.", "Code listening for an event, such as a server response."),
        race: t("Зависимость результата от порядка выполнения действий.", "Залежність результату від порядку виконання дій.", "A race condition makes the result depend on timing."),
        worker: t("Процесс, выполняющий тесты параллельно с другими процессами.", "Процес, що виконує тести паралельно з іншими процесами.", "A process running tests alongside other processes."),
        "half up": t("Округление до ближайшего значения с увеличением модуля на середине. 0,135 → 0,14.", "Округлення до найближчого значення зі збільшенням модуля посередині. 0,135 → 0,14.", "Round to nearest, with ties away from zero. 0.135 → 0.14."),
        HTTP: t("Протокол обмена запросами и ответами клиента и сервера.", "Протокол обміну запитами й відповідями клієнта та сервера.", "The request and response protocol between client and server."),
        JSON: t("Текстовый формат данных с объектами и массивами.", "Текстовий формат даних з об’єктами й масивами.", "A text data format with objects and arrays."),
        API: t("Интерфейс, через который программы взаимодействуют.", "Інтерфейс, через який взаємодіють програми.", "An interface for software to communicate."),
        UTC: t("Всемирное время, от которого считают смещение часовых поясов.", "Всесвітній час, від якого рахують зміщення часових поясів.", "The reference time for timezone offsets."),
        "ISO 8601": t("Стандарт записи даты и времени, например 2026-04-01T10:00:00Z.", "Стандарт запису дати й часу, наприклад 2026-04-01T10:00:00Z.", "A date and time notation standard, e.g. 2026-04-01T10:00:00Z."),
        snapshot: t("Сохранённый эталон для сравнения.", "Збережений зразок для порівняння.", "A saved reference for comparison."),
        cursor: t("Метка, по которой API отдаёт следующую страницу.", "Позначка, за якою API віддає наступну сторінку.", "A token for requesting the next page."),
        total: t("Общее число записей на всех страницах.", "Загальна кількість записів на всіх сторінках.", "Record count across all pages."),
        GET: t("HTTP-запрос на чтение данных.", "HTTP-запит на читання даних.", "An HTTP request to retrieve data."),
        cache: t("Временная копия данных, которая может устареть.", "Тимчасова копія даних, що може застаріти.", "A temporary copy of data that may become stale."),
        HAR: t("Архив сетевых запросов и ответов. Может содержать секреты.", "Архів мережевих запитів і відповідей. Може містити секрети.", "An archive of network requests and responses. May contain secrets."),
        cookie: t("Данные, которые браузер хранит для сайта. Могут содержать идентификатор сеанса.", "Дані, які браузер зберігає для сайту. Можуть містити ідентифікатор сесії.", "Site data stored in the browser. May include a session ID."),
        locale: t("Язык и региональные настройки интерфейса.", "Мова й регіональні налаштування інтерфейсу.", "Language and regional settings."),
        viewport: t("Видимая область страницы в браузере.", "Видима область сторінки у браузері.", "The visible area of a page in the browser."),
        SLA: t("Согласованное требование к качеству услуги, например срок доставки.", "Узгоджена вимога до якості послуги, наприклад строк доставки.", "An agreed service level, such as a delivery deadline."),
        job: t("Задача, которую система выполняет в фоне.", "Задача, яку система виконує у фоновому режимі.", "Work the system performs in the background."),
        ID: t("Идентификатор конкретной записи.", "Ідентифікатор конкретного запису.", "An identifier for a specific record."),
        tie: t("Совпадение значений ключа сортировки.", "Збіг значень ключа сортування.", "A tie means the sort keys are equal."),
        "release gate": t("Обязательное условие выпуска версии.", "Обов’язкова умова випуску версії.", "A requirement that must be met before shipping."),
        SKIP: t("Тест пропущен. Успешного результата нет.", "Тест пропущено. Успішного результату немає.", "The test was skipped. There is no pass result."),
    }
    return <div className="mb-5 flex flex-wrap items-start gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 py-1.5 font-semibold text-muted-foreground"><BookOpen size={14}/>{t("Словарь", "Словник", "Glossary")}</span>
        {terms.map(term => <details key={term} className="max-w-full rounded-lg border border-border bg-muted/40 open:w-full">
            <summary className="cursor-pointer px-2.5 py-1.5 font-mono font-medium">{term}</summary>
            <p className="px-3 pb-3 pt-1 text-sm leading-6">{dictionary[term]}</p>
        </details>)}
    </div>
}
