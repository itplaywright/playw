import { ArrowRight, MessageSquare } from "lucide-react"
import { Link } from "@/i18n/routing"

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
        label: "Навчальний приклад",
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
        label: "Учебный пример",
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
        label: "Worked example",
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

    return (
        <details className="rounded-2xl border border-sky-400/30 bg-sky-500/5 p-4">
            <summary className="cursor-pointer rounded text-sm font-bold text-sky-200 focus-visible:outline focus-visible:outline-sky-400">
                {copy.title}
            </summary>
            <div className="mt-4 space-y-4 text-sm text-slate-200">
                <p className="text-xs font-semibold text-sky-300">{copy.label}</p>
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
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <p>{copy.next}</p>
                    <Link href="/pricing" className="inline-flex items-center gap-2 rounded-lg bg-sky-300 px-3 py-2 font-bold text-slate-950 hover:bg-sky-200">
                        {copy.plans}<ArrowRight size={15} aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </details>
    )
}
