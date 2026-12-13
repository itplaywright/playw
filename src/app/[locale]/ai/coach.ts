// Local writing cues only. No prompt text is persisted or sent to a model.
const topics = [
    [/оплат|плат[еёі]ж|чек|списан|замовлен|заказ|pay|charg|receipt|order|42/i, /settled|транзакц|ідентиф|идентиф|\bid\b|банк|bank|ledger|transaction/i],
    [/банер|баннер|banner|alert|видим|visible/i, /false|assert|expect|верн|повер|значен|value|boolean|результат|result/i],
    [/корзин|кошик|cart|qty|кільк|колич|quantity/i, /гран|меж|bound|сусід|сосед|neigh|\b11\b/i],
    [/save|сохран|зберег|profile|проф[иі]л/i, /рол[ьиі]|role|dialog|діалог|диалог|контейнер|container|област|scope/i],
    [/таймаут|очікуван|ожидан|timeout|saved|\bci\b/i, /trace|трас|статус|ответ|відповід|server|сервер|response|status|500/i],
    [/search|пошук|поиск|response|ответ|відповід/i, /поряд|слушат|слухач|підпис|подпис|listener|timeline|order|хронолог|шкал/i],
    [/parallel|worker|паралл|паралел|процесс|процес|корзин|кошик|cart/i, /shared|спільн|общ|аккаунт|акаунт|account|мутац|измен|змін|mutat|\bid\b/i],
    [/скид|зниж|цен[аыу]|цін|price|discount|0[.,]05/i, /округ|round|цент|cent/i],
    [/order|заказ|замов|200|api/i, /\bok\b|body|json|тіл|тел[оа]|бизнес|бізнес|business|stock/i],
    [/дат[ауиы]|timestamp|updatedat|createdat|date/i, /iso|utc|формат|format|инвариант|інваріант|поряд|order|dynamic|динами|динамі/i],
    [/страниц|сторін|pagination|page|экспорт|експорт|export|пагінац|пагинац/i, /total|курсор|cursor|next|дублик|дублік|duplicate/i],
    [/cancel|отмен|скасув|имя|ім’я|name/i, /reload|server|перезагруз|перезавантаж|сохран|збереж|повтор|reopen|persist|сервер/i],
    [/метод|method|playwright|smartbutton|smart_button/i, /верси|версі|version|api|документ|docs|types|тип[ыи]/i],
    [/лог|log|har|данн|дані|data/i, /санит|знеособ|обезлич|удал|видал|redact|saniti|приват|cookie|токен|token|secret/i],
    [/язык|мов[аиу]|locale|укра[иї]|ukrain|локал/i, /перевод|переклад|текст|text|label|translat|ім’я|имен|имя|name/i],
    [/меню|menu|mobile|моб[иі]л/i, /видим|прихов|скрыт|hidden|visible|рол[ьиі]|role/i],
    [/письм|лист|receipt|mail|202|job/i, /достав|очеред|черг|queue|deliver|sla|срок|термін/i],
    [/сорт|sort|цен[ыаеу]|цін|price/i, /одинак|рівн|равн|однак|одн[оі]єї|одной|однієї|equal|tie|same|\bid\b/i],
    [/search|пошук|поиск|tea/i, /поряд|врем|час|задерж|затрим|order|time|delay|race|гонк/i],
    [/рел[иі]з|release|419|build|сборк|збірк/i, /skip|пропущ|пропуск|обязат|обов’яз|обов'яз|mandatory|gate|risk|риск|ризик|payment/i],
]
const action = /проверь|проверить|перевір|сравн|порівн|зістав|сопостав|проанал|разбер|розбер|найд|знай|опред|визнач|поясн|объясн|построй|побуд|созда|створ|покаж|состав|склад|сформ|напиш|відокрем|отдел|виділи|выдел|восстанов|віднов|назови|назви|\b(check|match|identify|verify|analy[sz]e|test|find|compare|trace|explain|write|build|create|show|list|audit|validate|review|generate|inspect|design|assess|separate|correlate)\b/i
const format = /таблиц|списк|переч|список|крок|шаг|формат|звіт|отч[её]т|чек-?лист|пункт|блок кода|блок коду|приклад|пример|\b(table|steps?|list|report|summary|checklist|example|diff|snippet|format|markdown|json|csv)\b/i

export function reviewPrompt(input: string, index: number, locale: string, hint: string) {
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const [context, proof] = topics[index]
    const checks = [
        { label: t("Контекст", "Контекст", "Context"), rule: context, tip: t("Назови объект или событие из задачи.", "Назви об’єкт або подію із завдання.", "Name the object or event from the brief.") },
        { label: t("Действие", "Дія", "Action"), rule: action, tip: t("Начни с глагола, например «сравни» или «проверь».", "Почни з дієслова, наприклад «порівняй» або «перевір».", "Start with a verb such as compare or verify.") },
        { label: t("Доказательства", "Докази", "Evidence"), rule: proof, tip: hint },
        { label: t("Формат", "Формат", "Output"), rule: format, tip: t("Укажи формат ответа, например таблицу с фактами и выводами.", "Вкажи формат відповіді, наприклад таблицю з фактами та висновками.", "Specify an output, such as a table of facts and conclusions.") },
    ].map(({ rule, ...item }) => {
        const match = rule.exec(input)
        const word = match ? input.slice(0, match.index).split(/\s/).pop()! + input.slice(match.index).split(/\s/)[0] : ""
        return { ...item, word: word.slice(0, 36) }
    })
    return {
        checks,
        count: checks.filter(c => c.word).length,
        focused: checks.slice(0, 3).every(c => c.word) && input.trim().split(/\s+/).length >= 5,
    }
}
