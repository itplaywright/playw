import { followUpFor } from "./followups"

export function auditFor(id: number, locale: string) {
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const cases = [
        [t("За заказ 72 деньги списали дважды.", "За замовлення 72 кошти списано двічі.", "Order 72 was charged twice."),
         "order 72 · 2 receipts · ledger events\n#P1 settled", "#P2 settled", "#P1 settled · duplicate event", "payment_id · settled"],
        [t("Тест умеет обнаружить пропавший баннер.", "Тест виявляє зникнення банера.", "The test detects a missing banner."),
         "banner visible → PASS\nmutation: remove banner", "FAIL · expected visible", "PASS · assertions=0", "mutation → FAIL"],
        [t("Обе границы принимаются.", "Обидві межі приймаються.", "Both bounds are accepted."),
         "range [3..20] · qty=3 ✓", "qty=20 ✓", "qty=20 ✗", "qty=3 ✓ + qty=20 ✓"],
        [t("Клик сохранил именно профиль.", "Клік зберіг саме профіль.", "The click saved the profile."),
         "2 × Save · click #2 · 200 OK", "PUT /profile · saved", "PUT /billing · saved", "PUT /profile"],
        [t("Причина таймаута в том, что ответ пришёл позже 5 секунд.", "Причина таймауту в тому, що відповідь надійшла пізніше ніж за 5 секунд.", "The timeout was caused by a response arriving after 5 seconds."),
         "00.000 PUT /profile · 05.000 waiting for HTTP response → timeout", "06.100 response 200 · 06.120 Saved", "00.300 response 500", "response time > 5 s"],
        [t("Слушатель успел подписаться до ответа.", "Слухач підписався до відповіді.", "The listener was ready before the response."),
         "GET /items · response 40ms", "listener ready 20ms", "listener ready 60ms", "listener < response"],
        [t("Рабочие процессы изменили одну и ту же корзину.", "Процеси змінили один і той самий кошик.", "The workers modified the same cart."),
         "W1 · ADD cart/31", "W2 · CLEAR cart/31", "W2 · CLEAR cart/13", "cart_id W1 = W2"],
        [t("Сумма заказа округлена верно.", "Суму замовлення округлено правильно.", "The order total is rounded correctly."),
         "5 × $0.03 · −10% · half up", "UI $0.14", "UI $0.15", "0.15 × 0.9 = 0.135 → 0.14"],
        [t("Заказ создан.", "Замовлення створено.", "The order was created."),
         "POST /orders · HTTP 200", "ok=true · orderId=92 · created", "ok=false · OUT_OF_STOCK", "ok=true · orderId"],
        [t("Время обновления не раньше создания.", "Час оновлення не раніше створення.", "Update is no earlier than creation."),
         "2026-04-01 · created 12:00 +02:00", "updated 10:01 UTC", "updated 09:59 UTC", "created = 10:00 UTC"],
        [t("Выгружено 40 уникальных ID.", "Вивантажено 40 унікальних ID.", "The export has 40 distinct IDs."),
         "40 rows · page 1 = 1…20", "page 2 = 21…40", "page 2 = 20…39", "COUNT(DISTINCT id) = 40"],
        [t("Cancel сохранил старое имя.", "Cancel зберіг старе ім’я.", "Cancel preserved the original name."),
         "Lee → edit Pat → Cancel", "GET /profile → Lee", "GET /profile → Pat", "server = Lee"],
        [t("Метод существует в установленной версии.", "Метод існує у встановленій версії.", "The installed version includes this method."),
         "AI · confidence 99% · method X", "installed API · X present", "installed API · X absent", "installed API → X"],
        [t("В вырезке нет данных клиента.", "У фрагменті немає даних клієнта.", "The excerpt contains no customer details."),
         "PUT /cart · 422 · qty=0 · inspect headers", "headers removed · body: qty only", "header X-Customer-Email: [unmasked]", "customer fields = 0"],
        [t("В украинском интерфейсе правильная подпись.", "В українському інтерфейсі правильний підпис.", "The Ukrainian UI has the correct label."),
         "locale=uk · expected «Зберегти»", "button «Зберегти»", "button «Save»", "actual = Зберегти"],
        [t("Доступно ровно одно видимое меню.", "Доступне рівно одне видиме меню.", "Exactly one menu is visible."),
         "2 nodes · desktop visible", "mobile hidden", "mobile visible", "visible count = 1"],
        [t("Задача 99 уложилась в минуту.", "Задача 99 вклалася у хвилину.", "Job 99 met the one-minute deadline."),
         "12:00:00 · #99 accepted\n12:00:10 · #98 delivered", "12:00:59 · #99 delivered", "12:01:02 · #99 delivered", "#99 ≤ 60s"],
        [t("Порядок равных цен верный.", "Порядок однакових цін правильний.", "Equal-price items are ordered correctly."),
         "$7 #41 · $7 #14 · sort price ↑, ID ↑", "#14 → #41", "#41 → #14", "14 < 41"],
        [t("Интерфейс проигнорировал устаревший ответ.", "Інтерфейс проігнорував застарілу відповідь.", "The UI ignored the stale response."),
         "input=Tea · 100ms Tea · 500ms Te → Telephone", "600ms UI Tea", "600ms UI Telephone", "UI = Tea"],
        [t("Сборка 420 выполнила все требования к платежам.", "Збірка 420 виконала всі вимоги до платежів.", "Build 420 satisfies the payment gate."),
         "gate = retry + refund PASS\n419 refund PASS · 420 retry PASS", "420 refund PASS", "420 refund SKIP", "420 retry PASS + 420 refund PASS"],
    ]
    const [claim, sample, confirms, refutes, rule] = cases[id]
    const partial = [
        "#P2 · status unavailable", "banner visible → second run PASS",
        "qty=19 ✓", "GET /profile · 200", "00.300 GET /avatar · 200",
        "click 10ms", "W2 · CLEAR cart/[unknown]", "subtotal $0.15", "requestId=92",
        "updated 10:01 · timezone unknown", "page 2 · 20 rows · IDs unavailable",
        "dialog closed", "latest online API · X present", "headers · preview unavailable",
        "button visible · label unknown", "mobile · CSS not captured", "12:00:55 · #98 delivered",
        "items=2 · IDs hidden", "500ms · response logged · UI unavailable", "419 retry PASS · 420 checkout PASS",
    ]
    const labels = [
        t("Подтверждено", "Підтверджено", "Confirmed"),
        t("Опровергнуто", "Спростовано", "Refuted"),
        t("Мало данных", "Бракує даних", "Inconclusive"),
    ]
    return { followUp: followUpFor(id, locale), claim, sample, rule, labels, lines: [confirms, refutes, partial[id]] }
}
