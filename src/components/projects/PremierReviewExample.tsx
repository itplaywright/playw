import { ArrowRight, MessageSquare } from "lucide-react"
import { Link } from "@/i18n/routing"
import { walkthrough } from "./premierWalkthrough"

export const premierReviewTaskIds = [88, 104, 119]

const examples = {
    typescript: {
        before: "await expect(page).toHaveURL(/\\/event\\//);",
        after: 'await expect(page).toHaveURL(expectedUrl);\nawait expect(page.getByRole("heading", { level: 1 }))\n    .toHaveText(cardName);',
    },
    python: {
        before: 'expect(page).to_have_url(re.compile(r"/event/"))',
        after: 'expect(page).to_have_url(expected_url)\nexpect(page.get_by_role("heading", level=1)).to_have_text(card_name)',
    },
    csharp: {
        before: 'await Expect(Page).ToHaveURLAsync(new System.Text.RegularExpressions.Regex("/event/"));',
        after: 'await Expect(Page).ToHaveURLAsync(expectedUrl);\nawait Expect(Page.GetByRole(AriaRole.Heading, new() { Level = 1 }))\n    .ToHaveTextAsync(cardName);',
    },
}

const translations = {
    uk: {
        title: "Як ментор перевіряє тест",
        question: "Обидві картки через дефект відкривають ту саму подію. Чи помітить це ваш тест?",
        before: "Перша версія",
        mentor: "Коментар ментора",
        feedback: "Перевірка шукає /event/ в адресі. Тест буде зеленим навіть на сторінці чужого забігу. До кліку збережіть повну адресу й назву вибраної картки. Після кліку звірте обидва значення. Повторіть для другої картки.",
        after: "Фрагмент після правки",
        next: "Хочете отримати коментарі до свого Pull Request?",
        plans: "Переглянути тарифи з рев’ю",
    },
    ru: {
        title: "Как ментор проверяет тест",
        question: "Из-за дефекта обе карточки открывают одно событие. Заметит ли это ваш тест?",
        before: "Первая версия",
        mentor: "Комментарий ментора",
        feedback: "Проверка ищет /event/ в адресе. Тест пройдёт даже на странице чужого забега. До клика сохраните полный адрес и название выбранной карточки. После клика сравните оба значения. Повторите для второй карточки.",
        after: "Фрагмент после правки",
        next: "Хотите получить комментарии к своему Pull Request?",
        plans: "Посмотреть тарифы с ревью",
    },
    en: {
        title: "How a mentor reviews a test",
        question: "A bug sends both cards to the same event. Would your test catch it?",
        before: "First version",
        mentor: "Mentor feedback",
        feedback: "This assertion looks for /event/ in the URL, so it also passes on the wrong race page. Capture the selected card’s full URL and name before clicking, then assert both values on the destination. Repeat for the second card.",
        after: "Revised assertions",
        next: "Want feedback on your own pull request?",
        plans: "View plans with review",
    },
}

export default function PremierReviewExample({
    language,
    locale,
}: {
    language: keyof typeof examples
    locale: "uk" | "ru" | "en"
}) {
    const copy = translations[locale]
    const example = examples[language]
    const test = walkthrough[language]
    const steps = {
        uk: [
            "1. Що перевіряємо",
            "У каталозі Upcoming Events збережіть назви й адреси двох різних забігів до першого кліку. Після переходу звірте адресу, заголовок і кнопку Event Information. Поверніться назад і повторіть перевірку для другої картки.",
            "2. Як виправити тест після рев’ю",
            "3. Готовий файл",
            "4. Запуск у терміналі",
            "Створіть порожню папку. Виконайте команди по черзі, а перед останньою збережіть файл тесту в поточній папці.",
            "5. Приклад README.md",
            "Приклад із вигаданими даними. Замініть їх фактичними результатами з консолі. Якщо назва або шлях не збігаються, додайте кроки відтворення й скриншот або Trace. Такий дефект блокує реліз.",
            "Картка | Очікувано | Фактично | Результат",
            "Пройдено",
        ],
        ru: [
            "1. Что проверяем",
            "В каталоге Upcoming Events сохраните названия и адреса двух разных забегов до первого клика. После перехода сравните адрес, заголовок и кнопку Event Information. Вернитесь назад и повторите проверку для второй карточки.",
            "2. Как исправить тест после ревью",
            "3. Готовый файл",
            "4. Запуск в терминале",
            "Создайте пустую папку. Выполните команды по порядку, а перед последней сохраните файл теста в текущей папке.",
            "5. Пример README.md",
            "Пример с вымышленными данными. Замените их результатами из консоли. Если название или путь не совпадают, приложите шаги воспроизведения и скриншот или Trace. Такой дефект блокирует релиз.",
            "Карточка | Ожидается | Фактически | Результат",
            "Пройдено",
        ],
        en: [
            "1. What to verify",
            "Capture two distinct event names and paths from Upcoming Events before clicking. Check the URL, heading and Event Information button. Go back and repeat for the second card.",
            "2. Fixing the test after review",
            "3. Complete test file",
            "4. Run in a terminal",
            "Start in an empty folder. Run the commands in order and save the test file in the current directory before the last command.",
            "5. Sample README.md",
            "Replace these fictional examples with your console results. For a mismatch, include reproduction steps and a screenshot or trace. A wrong event blocks release.",
            "Card | Expected | Actual | Result",
            "Passed",
        ],
    }[locale]
    const readme = [
        test.command.split("\n").at(-1),
        "",
        steps[8],
        "--- | --- | --- | ---",
        ...["City 5K", "Night Trail"].map((name, index) => {
            const result = `/event/${index ? "night_trail" : "city_5k"} · ${name} · Event Information ✓`
            return `${name} | ${result} | ${result} | ${steps[9]}`
        }),
    ].join("\n")

    return (
        <section className="space-y-4 text-sm text-slate-200">
            <h3 className="font-bold text-sky-200">{steps[0]}</h3>
            <p>{steps[1]}</p>
            <details open className="rounded-2xl border border-sky-400/30 bg-sky-500/5 p-4">
            <summary className="cursor-pointer rounded text-sm font-bold text-sky-200 focus-visible:outline focus-visible:outline-sky-400">
                {steps[2]}
            </summary>
            <div className="mt-4 space-y-4 text-sm text-slate-200">
                <p>{copy.question}</p>
                <div>
                    <p className="mb-2 font-semibold">{copy.before}</p>
                    <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs"><code>{example.before}</code></pre>
                </div>
                <div className="rounded-xl border border-sky-400/20 p-3">
                    <p className="mb-1 flex items-center gap-2 font-semibold text-sky-300"><MessageSquare size={15} />{copy.mentor}</p>
                    <p>{copy.feedback}</p>
                </div>
                <div>
                    <p className="mb-2 font-semibold">{copy.after}</p>
                    <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs"><code>{example.after}</code></pre>
                </div>
            </div>
            </details>
            <h3 className="font-bold text-sky-200">{steps[3]} · {test.file}</h3>
            <pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-5"><code>{test.code}</code></pre>
            <h3 className="font-bold text-sky-200">{steps[4]}</h3>
            <p>{steps[5]}</p>
            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-5"><code>{test.command}</code></pre>
            <h3 className="font-bold text-sky-200">{steps[6]}</h3>
            <p>{steps[7]}</p>
            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-5"><code>{readme}</code></pre>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <p>{copy.next}</p>
                    <Link href="/pricing" className="inline-flex items-center gap-2 rounded-lg bg-sky-300 px-3 py-2 font-bold text-slate-950 hover:bg-sky-200">
                        {copy.plans}<ArrowRight size={15} aria-hidden="true" />
                    </Link>
            </div>
        </section>
    )
}
