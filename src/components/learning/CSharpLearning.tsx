import { BookOpen, Download, Terminal } from "lucide-react"
import Link from "next/link"

const lessons = [
    {
        id: "csharp",
        method: "CountFailed",
        ru: ["C# для QA", "Коллекции позволяют обработать результаты всего прогона одним проходом. Сравнивайте системные статусы с StringComparison.OrdinalIgnoreCase, чтобы сравнение не зависело от языка ОС.", "Реализуйте CountFailed. Для passed, FAILED, skipped, failed верните 2, для пустого массива — 0."],
        uk: ["C# для QA", "Колекції дають змогу обробити результати всього запуску одним проходом. Використовуйте StringComparison.OrdinalIgnoreCase для порівняння системних статусів незалежно від мови ОС.", "Реалізуйте CountFailed. Для passed, FAILED, skipped, failed поверніть 2, для порожнього масиву — 0."],
        en: ["C# for QA", "Collections let you process an entire test run in one pass. Use StringComparison.OrdinalIgnoreCase for locale-independent comparison of system statuses.", "Implement CountFailed. Return 2 for passed, FAILED, skipped, failed, and 0 for an empty array."],
        code: 'string.Equals("FAILED", "failed", StringComparison.OrdinalIgnoreCase)',
    },
    {
        id: "nunit",
        method: "IsValidQuantity",
        ru: ["Параметризованные тесты NUnit", "TestCase запускает один метод с разными аргументами. Для диапазона проверьте обе границы и соседние значения: это выявит ошибки в операторах сравнения.", "Реализуйте IsValidQuantity для диапазона от 1 до 5 включительно. Проверьте случаи 0, 1, 5 и 6 через готовые TestCase."],
        uk: ["Параметризовані тести NUnit", "TestCase запускає один метод із різними аргументами. Для діапазону перевіряйте обидві межі та сусідні значення.", "Реалізуйте IsValidQuantity для діапазону від 1 до 5 включно. Перевірте 0, 1, 5 і 6 через готові TestCase."],
        en: ["Parameterized NUnit tests", "TestCase runs the same method with different inputs. For a range, cover both boundaries and their neighbors to catch comparison mistakes.", "Implement IsValidQuantity for the inclusive range 1–5. Run the supplied TestCase inputs 0, 1, 5, and 6."],
        code: "[TestCase(0, false)]\n[TestCase(1, true)]",
    },
    {
        id: "playwright",
        method: "SubmitFeedback",
        ru: ["Локаторы и ожидания Playwright", "GetByLabel ищет поле по подписи, а GetByRole — кнопку по роли и доступному имени. Expect повторяет проверку до тайм-аута, пока браузер обновляет интерфейс.", "В SubmitFeedback заполните поле Message текстом Great event и нажмите Send. Проверьте, что элемент с ролью Status показывает Thank you. Используйте встроенную HTML-страницу."],
        uk: ["Локатори й очікування Playwright", "GetByLabel шукає поле за підписом, а GetByRole — кнопку за роллю та доступним ім’ям. Expect повторює перевірку, поки браузер оновлює інтерфейс.", "У SubmitFeedback заповніть поле Message текстом Great event і натисніть Send. Перевірте, що елемент із роллю Status показує Thank you. Використайте вбудовану HTML-сторінку."],
        en: ["Playwright locators and assertions", "GetByLabel finds a field by its label, while GetByRole finds a button by its role and accessible name. Expect retries while the browser updates the UI.", "In SubmitFeedback, enter Great event in Message and click Send. Assert that the Status element shows Thank you. Use the supplied HTML page."],
        code: 'await Page.GetByRole(AriaRole.Button, new() { Name = "Send" }).ClickAsync();',
    },
    {
        id: "regression",
        method: "VerifyCartTotal",
        ru: ["Регрессия корзины", "Каждый TestCase начинает с новой страницы. Проверьте начальное состояние, выполните действие, затем сравните точный итог. Это помогает отличить дефект действия от дефекта начальных данных.", "Завершите VerifyCartTotal. Начальный итог AED 25.00. После выбора количества 2 должно появиться AED 50.00, после выбора 3 — AED 75.00."],
        uk: ["Регресія кошика", "Кожен TestCase починається з нової сторінки. Перевірте початковий стан, виконайте дію, а тоді звірте точний підсумок.", "Завершіть VerifyCartTotal. Початковий підсумок AED 25.00. Для кількості 2 очікуйте AED 50.00, для 3 — AED 75.00."],
        en: ["Cart regression", "Each TestCase starts with a fresh page. Assert the initial state, take the action, and then verify the exact total to isolate failures.", "Complete VerifyCartTotal. The initial total is AED 25.00. Selecting 2 should produce AED 50.00, and selecting 3 should produce AED 75.00."],
        code: 'await Page.GetByLabel("Quantity").SelectOptionAsync(quantity);',
    },
]

const copy = {
    ru: {
        title: "C# и .NET 10", intro: "Четыре урока по автоматизации тестирования с NUnit и Playwright. В конце — параметризованная проверка корзины.",
        setup: "Подготовка проекта", setupLink: "Настройка для вашей ОС", download: "Скачать LearningTests.cs",
        install: "Установите .NET 10 SDK и PowerShell 7. Создайте проект первыми тремя командами, добавьте скачанный файл в папку CSharpLearning, затем соберите проект и установите Chromium.",
        exercise: "Практика", run: "Уберите Assert.Inconclusive после выполнения упражнения и запустите dotnet test. NUnit отметит незавершённые задачи как пропущенные. Все проверки выполняются локально.",
    },
    uk: {
        title: "C# і .NET 10", intro: "Чотири уроки з автоматизації тестування з NUnit і Playwright. Наприкінці — параметризована перевірка кошика.",
        setup: "Підготовка проєкту", setupLink: "Налаштування для вашої ОС", download: "Завантажити LearningTests.cs",
        install: "Установіть .NET 10 SDK і PowerShell 7. Створіть проєкт першими трьома командами, додайте завантажений файл до CSharpLearning, тоді зберіть проєкт і встановіть Chromium.",
        exercise: "Практика", run: "Після вправи приберіть Assert.Inconclusive і виконайте dotnet test. NUnit позначить незавершені вправи як пропущені. Усі перевірки виконуються локально.",
    },
    en: {
        title: "C# and .NET 10", intro: "Four lessons on test automation with NUnit and Playwright, ending with a parameterized cart regression.",
        setup: "Project setup", setupLink: "Setup for your operating system", download: "Download LearningTests.cs",
        install: "Install .NET 10 SDK and PowerShell 7. Run the first three commands, place the downloaded file in CSharpLearning, then build the project and install Chromium.",
        exercise: "Practice", run: "Remove Assert.Inconclusive when you complete an exercise and run dotnet test. NUnit marks unfinished exercises as skipped. All checks run locally.",
    },
}

export default function CSharpLearning({ locale }: { locale: string }) {
    const language = locale === "ru" || locale === "uk" ? locale : "en"
    const t = copy[language]

    return (
        <section className="space-y-8 py-5" aria-labelledby="csharp-workshop">
            <header className="space-y-3">
                <BookOpen aria-hidden="true" className="size-8 text-sky-500" />
                <h2 id="csharp-workshop" className="text-2xl font-bold">{t.title}</h2>
                <p className="max-w-2xl text-lg text-muted-foreground">{t.intro}</p>
            </header>

            <section className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-7">
                <h3 className="flex items-center gap-2 text-xl font-bold"><Terminal aria-hidden="true" className="size-5" />{t.setup}</h3>
                <p className="text-muted-foreground">{t.install}</p>
                <pre className="overflow-auto rounded-xl bg-slate-950 p-4 text-sm text-slate-100"><code>{[
                    "dotnet new nunit -n CSharpLearning -f net10.0",
                    "cd CSharpLearning",
                    "dotnet add package Microsoft.Playwright.NUnit",
                    "",
                    "dotnet build",
                    "pwsh -File bin/Debug/net10.0/playwright.ps1 install chromium",
                    "dotnet test",
                ].join("\n")}</code></pre>
                <div className="flex flex-wrap items-center gap-4">
                    <a href="/LearningTests.cs" download className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800"><Download aria-hidden="true" className="size-4" />{t.download}</a>
                    <Link href={`/${locale}/setup`} className="underline">{t.setupLink}</Link>
                </div>
                <p className="text-sm text-muted-foreground">{t.run}</p>
            </section>

            <div className="grid gap-4 md:grid-cols-2">
                {lessons.map(lesson => {
                    const [title, theory, exercise] = lesson[language]
                    return (
                        <section key={lesson.id} aria-labelledby={lesson.id} className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-7">
                            <h3 id={lesson.id} className="text-xl font-bold">{title}</h3>
                            <p className="text-muted-foreground">{theory}</p>
                            <pre className="overflow-auto rounded-lg bg-slate-950 p-3 text-sm text-slate-100"><code>{lesson.code}</code></pre>
                            <h4 className="font-semibold">{t.exercise} <code className="text-sky-600 dark:text-sky-400">{lesson.method}</code></h4>
                            <p>{exercise}</p>
                        </section>
                    )
                })}
            </div>
        </section>
    )
}
