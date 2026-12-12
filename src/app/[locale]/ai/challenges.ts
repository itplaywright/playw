import type { CourseLanguage } from "@/db/schema"

type Kind = "trace" | "code" | "prompt" | "duel" | "final"

export type Challenge = {
    kind: Kind
    question: string
    items: string[]
    answer: number[]
    reason: string
    ordered?: boolean
}

export function challengeFor(id: number, locale: string, language: CourseLanguage): Challenge | undefined {
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const snippet = (ts: string, py: string, cs: string) => (language === "python" ? py : language === "csharp" ? cs : ts).split("\n")
    const trace = (question: string, items: string[], answer: number[], reason: string): Challenge =>
        ({ kind: "trace", question, items, answer, reason })
    const code = (question: string, items: string[], line: number, reason: string): Challenge =>
        ({ kind: "code", question, items, answer: [line - 1], reason })
    const duel = (question: string, items: string[], correct: number, reason: string): Challenge =>
        ({ kind: "duel", question, items, answer: [correct], reason })
    const prompt = (context: string, action: string, format: string, distractor: string, reason: string): Challenge => ({
        kind: "prompt",
        question: t("Собери запрос по схеме. Один блок лишний.", "Склади запит за схемою. Один блок зайвий.", "Build a prompt using the template. Leave one block out."),
        items: [context, action, format, distractor], answer: [0, 1, 2], reason, ordered: true,
    })
    switch (id) {
        case 1: return trace(
            t("Какие две записи доказывают, что деньги списаны дважды за один заказ?", "Які два записи доводять подвійне списання за одне замовлення?", "Which two records prove the same order was charged twice?"),
            ["01.102  UI      click Pay", "01.210  BANK    order=42  #A71  settled", "01.275  BANK    order=43  #A73  settled", "01.298  MAIL    order=42  receipt sent", "01.361  BANK    order=42  #A72  settled"],
            [1, 4], t("Сверяй номер заказа и разные ID завершённых платежей.", "Звіряй номер замовлення та різні ID завершених платежів.", "Match the order number and distinct settled payment IDs."))
        case 2: return code(
            t("Укажи строку, где тест теряет результат проверки.", "Знайди рядок, де тест втрачає результат перевірки.", "Find the line where the test discards the result."),
            snippet("await page.goto('/cart')\nconst banner = page.getByRole('alert')\nawait page.getByText('Apply').click()\nawait banner.isVisible()\nawait page.close()",
                'page.goto("/cart")\nbanner = page.get_by_role("alert")\npage.get_by_text("Apply").click()\nbanner.is_visible()\npage.close()',
                'await Page.GotoAsync("/cart");\nvar banner = Page.GetByRole(AriaRole.Alert);\nawait Page.GetByText("Apply").ClickAsync();\nawait banner.IsVisibleAsync();\nawait Page.CloseAsync();'),
            4, t("Метод возвращает логическое значение. Сам вызов не проверяет, что оно истинно.", "Метод повертає логічне значення. Сам виклик не перевіряє, чи воно істинне.", "The method returns a boolean. Calling it alone never asserts that it is true."))
        case 3: return prompt(
            t("Корзина принимает целые числа от 1 до 10 включительно.", "Кошик приймає цілі числа від 1 до 10 включно.", "The cart accepts integers from 1 to 10 inclusive."),
            t("Проверь обе границы и ближайших соседей с обеих сторон.", "Перевір обидві межі й найближчі значення з обох боків.", "Test both boundaries and the nearest values on either side."),
            t("Верни таблицу «количество → ожидаемый результат».", "Поверни таблицю «кількість → очікуваний результат».", "Return a quantity → expected outcome table."),
            t("Оставь только допустимые значения.", "Залиш лише дозволені значення.", "Include only valid values."),
            t("Без 0 и 11 нельзя проверить отказ за границей диапазона.", "Без 0 і 11 неможливо перевірити відмову за межами діапазону.", "Without 0 and 11 you cannot verify rejection outside the range."))
        case 4: return duel(
            t("Какое решение сохранит смысл, если диалоги поменяют местами?", "Яке рішення збереже зміст, якщо діалоги поміняють місцями?", "Which solution survives a change in dialog order?"),
            [snippet("page.getByRole('dialog').first().getByText('Save')", "page.get_by_role('dialog').first.get_by_text('Save')", 'Page.GetByRole(AriaRole.Dialog).First.GetByText("Save")')[0],
             snippet("page.getByRole('dialog', { name: 'Profile' }).getByText('Save')", "page.get_by_role('dialog', name='Profile').get_by_text('Save')", 'Page.GetByRole(AriaRole.Dialog, new() { Name = "Profile" }).GetByText("Save")')[0]],
            1, t("Первый диалог может быть другим. Имя Profile описывает нужную область.", "Перший діалог може бути іншим. Ім’я Profile визначає потрібну область.", "The first dialog may change. The name Profile identifies the intended scope."))
        case 5: return trace(
            t("Найди запрос сохранения и его ответ по ID.", "Знайди запит збереження та його відповідь за ID.", "Pair the save request and its response by ID."),
            ["00.012  R8  PUT /profile", "00.023  R9  GET /avatar", "00.071  R9  200 OK", "00.124  R8  500 DB_BUSY", "05.012  UI  timeout"],
            [0,3], t("У запроса R8 есть ответ за 112 мс. Соседний 200 относится к аватару.", "Запит R8 отримав відповідь за 112 мс. Сусідній 200 стосується аватара.", "R8 returned in 112 ms. The nearby 200 belongs to the avatar."))
        case 6: return code(
            t("Какая строка начинает слушать сеть слишком поздно?", "Який рядок починає слухати мережу запізно?", "Which line starts listening too late?"),
            snippet("const btn = page.getByText('Search')\nawait btn.click()\nconst res = await page.waitForResponse('**/search')\nexpect(res.ok()).toBeTruthy()",
                'btn = page.get_by_text("Search")\nbtn.click()\nwith page.expect_response("**/search") as res:\n    pass\nassert res.value.ok',
                'var btn = Page.GetByText("Search");\nawait btn.ClickAsync();\nvar res = await Page.WaitForResponseAsync("**/search");\nAssert.That(res.Ok, Is.True);'),
            3, t("Начни ожидание до действия, которое вызывает запрос.", "Почни очікування до дії, яка викликає запит.", "Start waiting before the action that triggers the request."))
        case 7: return trace(
            t("Какие две операции конфликтуют?", "Які дві операції конфліктують?", "Which two operations conflict?"),
            ["W1   GET cart/17", "W1   ADD cart/17 Tea", "W2   CLEAR cart/71", "W2   CLEAR cart/17", "W1   GET cart/17"],
            [1,3], t("Ищи записи в одну и ту же корзину из разных процессов.", "Шукай зміни одного кошика з різних процесів.", "Look for writes to the same cart by different workers."))
        case 8: return duel(
            t("Выбери расчёт по правилу округления заказа.", "Обери розрахунок за правилом округлення замовлення.", "Which formula rounds at order level?"),
            ["halfUp(3 × 0.05 × 0.90, 2)", "3 × halfUp(0.05 × 0.90, 2)"], 0,
            t("Положение скобок определяет, где теряются доли цента.", "Положення дужок визначає, де втрачаються частки цента.", "The parentheses determine when fractional cents are lost."))
        case 9: return trace(
            t("Что в ответе подтверждает бизнес-отказ и его причину?", "Що у відповіді підтверджує відмову та її причину?", "Which fields identify business rejection and its cause?"),
            ["HTTP 200", "ok: false", "elapsed: 104ms", "error: OUT_OF_STOCK", "currency: EUR"],
            [1,3], t("Поле ok даёт исход операции, error объясняет причину.", "Поле ok містить результат операції, error пояснює причину.", "The ok field states the outcome. The error field explains why."))
        case 10: return prompt(
            t("В ответе API обязательны createdAt и updatedAt в UTC.", "У відповіді API обов’язкові createdAt і updatedAt в UTC.", "API responses require createdAt and updatedAt in UTC."),
            t("Сверь ISO 8601 и порядок двух дат.", "Перевір ISO 8601 і порядок двох дат.", "Check ISO 8601 and the order of the timestamps."),
            t("Покажи проверки и один пример неверного ответа.", "Покажи перевірки та один приклад хибної відповіді.", "Show assertions and one invalid response."),
            t("Сравни updatedAt с датой из вчерашнего снимка.", "Порівняй updatedAt з датою вчорашнього знімка.", "Compare updatedAt to yesterday’s snapshot."),
            t("Проверяем правило, которое остаётся верным при смене даты.", "Перевіряємо правило, яке діє після зміни дати.", "Test an invariant that survives a date change."))
        case 11: return trace(
            t("Какие поля указывают на неполную выгрузку из 20 строк?", "Які поля вказують на неповне вивантаження з 20 рядків?", "Which fields show that a 20-row export is incomplete?"),
            ["limit: 20", "total: 21", "offset: 0", "sort: id", "next: c20"], [1,4],
            t("Лимит описывает размер страницы. Общее число и курсор показывают остаток.", "Ліміт описує розмір сторінки. Загальна кількість і курсор показують залишок.", "Limit describes page size. Total and next reveal remaining records."))
        case 12: return trace(
            t("Выбери два серверных снимка, чтобы доказать изменение.", "Обери два серверні знімки, щоб довести зміну.", "Select two server snapshots that prove the change."),
            ["GET /profile → Alex", "INPUT name=Sam", "UI Cancel", "RELOAD", "GET /profile → Sam"], [0,4],
            t("Сравни данные сервера до редактирования и после перезагрузки.", "Порівняй дані сервера до редагування й після перезавантаження.", "Compare server data before editing and after reload."))
        case 13: return code(
            t("Найди выдуманный метод в предложении AI.", "Знайди вигаданий метод у пропозиції AI.", "Spot the invented method in the AI suggestion."),
            snippet("await page.goto('/shop')\nconst buy = page.findSmartButton('Buy')\nawait buy.click()\nawait page.goBack()",
                'page.goto("/shop")\nbuy = page.find_smart_button("Buy")\nbuy.click()\npage.go_back()',
                'await Page.GotoAsync("/shop");\nvar buy = Page.FindSmartButton("Buy");\nawait buy.ClickAsync();\nawait Page.GoBackAsync();'),
            2, t("В стандартном Playwright нет такого поиска кнопки. Запроси локатор по роли.", "У стандартному Playwright немає такого пошуку кнопки. Запитай локатор за роллю.", "Standard Playwright has no smart button lookup. Ask for a role locator."))
        case 14: return trace(
            t("Отметь всё, что нужно удалить из лога перед передачей.", "Познач усе, що слід видалити з логу перед передаванням.", "Mark everything that must be removed before sharing."),
            ["PUT /cart", "Cookie: [session]", "qty=0", "email: [customer]", "422 Invalid quantity", "Authorization: [token]"], [1,3,5],
            t("Убери персональные данные, токены и cookies. Оставь минимальный пример ошибки.", "Прибери особисті дані, токени та cookies. Залиш мінімальний приклад помилки.", "Remove personal data, tokens and cookies. Keep a minimal failure example."))
        case 15: return duel(
            t("Что поймает случайный английский текст в украинской версии?", "Що виявить випадковий англійський текст в українській версії?", "Which check catches accidental English text in Ukrainian?"),
            ["button[name=/Save|Зберегти/]", "locale=uk → button[name='Зберегти']"], 1,
            t("Проверка с двумя вариантами пропустит неверный перевод.", "Перевірка з двома варіантами пропустить хибний переклад.", "Accepting both labels would hide a missing translation."))
        case 16: return duel(
            t("Как найти активное меню независимо от порядка узлов?", "Як знайти активне меню незалежно від порядку вузлів?", "Find the active menu regardless of DOM order."),
            ["role=navigation[name='Main']  ·  visible", ".menu:last-child"], 0,
            t("Последний элемент может оказаться скрытым после изменения разметки.", "Останній елемент може стати прихованим після зміни розмітки.", "The last element could be hidden after a layout change."))
        case 17: return trace(
            t("Какие две отметки доказывают нарушение срока для задачи 83?", "Які дві позначки доводять порушення строку для задачі 83?", "Which two entries prove job 83 missed its deadline?"),
            ["10:00:00  #83 accepted", "10:00:03  #82 delivered", "10:00:21  #83 queued", "10:01:05  #83 queued", "10:01:07  #84 accepted"], [0,3],
            t("Через 65 секунд та же задача остаётся в очереди.", "Через 65 секунд та сама задача залишається в черзі.", "The same job is still queued after 65 seconds."))
        case 18: return prompt(
            t("Каталог отсортирован по цене, затем по ID по возрастанию.", "Каталог відсортовано за ціною, потім за ID за зростанням.", "The catalog sorts by price, then ascending ID."),
            t("Создай пару товаров одной цены с обратным порядком ID.", "Створи пару товарів однієї ціни зі зворотним порядком ID.", "Create two equally priced items in descending ID order."),
            t("Верни исходный и ожидаемый массивы ID.", "Поверни початковий та очікуваний масиви ID.", "Return input and expected ID arrays."),
            t("Исключи повторяющиеся цены.", "Виключи однакові ціни.", "Exclude duplicate prices."),
            t("Для проверки второго ключа нужны одинаковые значения первого.", "Для перевірки другого ключа потрібні однакові значення першого.", "Testing the secondary key requires a tie on the first."))
        case 19: return { ordered: true, ...trace(
            t("Выбери ответы в порядке их прихода, от раннего к позднему.", "Обери відповіді в порядку надходження, від першої до останньої.", "Select responses in arrival order, earliest first."),
            ["420ms  RESP Te → Telephone", "010ms  GET Te", "120ms  RESP Tea → Tea", "030ms  GET Tea"], [2,0],
            t("Запрос Tea ушёл позже, но вернулся раньше Te.", "Запит Tea пішов пізніше, але повернувся раніше за Te.", "Tea started later but returned before Te.")) }
        case 20: return {
            kind: "final",
            question: t("Релиз через 8 минут. Найди правило допуска и две записи, которые его нарушают.", "Реліз за 8 хвилин. Знайди правило допуску та два записи, які його порушують.", "Release in 8 minutes. Find the release gate and two entries that violate it."),
            items: ["CI-91 · build 418 · refund PASS", "POL-7 · payments/* → 100% PASS required", "CI-92 · build 419 · payments/retry SKIP", "OBS-4 · build 419 · p95 185ms ✓", "CI-93 · build 419 · payments/refund SKIP", "CI-94 · build 419 · checkout PASS", "OPS-2 · build 419 · rollback ready"],
            answer: [1,2,4],
            reason: t("Для сборки 419 нужны POL-7, CI-92 и CI-93. Успех на предыдущей сборке не переносится.", "Для збірки 419 потрібні POL-7, CI-92 і CI-93. Успіх попередньої збірки не переноситься.", "Build 419 needs POL-7, CI-92 and CI-93. The earlier build’s pass does not carry over."),
        }
    }
}
