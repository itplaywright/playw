"use client"

import { useState, type ComponentProps } from "react"
import { ArrowRight, ExternalLink, Flag, ShieldCheck } from "lucide-react"
import { useLocale } from "next-intl"
import { Link } from "@/i18n/routing"
import TaskDialog from "./TaskDialog"
import { premierReviewTaskIds } from "./PremierReviewExample"

type Task = NonNullable<ComponentProps<typeof TaskDialog>["task"]>

const messages = {
    uk: {
        demo: "Демо проєкту",
        title: "Перевірте сайт спортивних подій",
        intro: "Оберіть задачу, прочитайте вимоги й спробуйте написати перевірку в Playwright.",
        site: "Відкрити Premier Online",
        open: "Відкрити задачу",
        start: "Почати з цієї задачі",
        review: "Готовий тест і рев’ю ментора",
        event: "Дві картки можуть помилково відкрити один забіг. Напишіть тест, який це помітить.",
        privacy: "Перевірте, що гість може відкрити й прочитати політику конфіденційності з футера на телефоні та комп’ютері.",
        empty: "Завдання для цього стеку зараз недоступні.",
        upgrade: "Хочете надіслати власний тест ментору?",
        plans: "Переглянути тарифи",
    },
    ru: {
        demo: "Демо проекта",
        title: "Проверьте сайт спортивных событий",
        intro: "Выберите задачу, прочитайте требования и попробуйте написать проверку в Playwright.",
        site: "Открыть Premier Online",
        open: "Открыть задачу",
        start: "Начать с этой задачи",
        review: "Готовый тест и ревью ментора",
        event: "Две карточки могут ошибочно открыть один забег. Напишите тест, который это заметит.",
        privacy: "Проверьте, что гость может открыть и прочитать политику конфиденциальности из подвала на телефоне и компьютере.",
        empty: "Задачи для этого стека сейчас недоступны.",
        upgrade: "Хотите отправить свой тест ментору?",
        plans: "Посмотреть тарифы",
    },
    en: {
        demo: "Project demo",
        title: "Test a sports event website",
        intro: "Choose a task, read its requirements, and try writing a Playwright test.",
        site: "Open Premier Online",
        open: "Open task",
        start: "Start this task",
        review: "Worked example and mentor review",
        event: "Two cards could open the same race by mistake. Write a test that would catch it.",
        privacy: "Verify that a guest can open and read the privacy policy from the footer on mobile and desktop.",
        empty: "Tasks for this stack are currently unavailable.",
        upgrade: "Want a mentor to review your test?",
        plans: "View plans",
    },
}

export default function PremierDemoBoard({ boardId, tasks, language, targetUrl }: {
    boardId: number
    tasks: Task[]
    language?: string
    targetUrl: string
}) {
    const locale = useLocale()
    const t = messages[locale === "en" || locale === "ru" ? locale : "uk"]
    const [selected, setSelected] = useState<Task | null>(null)
    const stack = language === "python" ? "Python · pytest" : language === "csharp" ? "C# · NUnit" : "TypeScript · Playwright Test"

    return (
        <main className="relative min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-8 sm:py-10">
                <section className="rounded-3xl border border-sky-300/15 bg-gradient-to-br from-[#122a49] via-[#101c32] to-[#101827] p-5 sm:p-8">
                    <p className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-200">
                        <span>{t.demo}</span>
                        <span aria-hidden="true" className="text-sky-500">·</span>
                        <span>{stack}</span>
                    </p>
                    <h2 className="max-w-xl text-2xl font-bold tracking-tight text-white sm:text-4xl">{t.title}</h2>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">{t.intro}</p>
                    <a href={targetUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-sky-200 hover:underline">
                        {t.site}<ExternalLink size={15} aria-hidden="true" />
                    </a>
                </section>

                {tasks.length ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {tasks.map(task => {
                            const primary = premierReviewTaskIds.includes(task.id)
                            const title = (locale === "en" ? task.titleEn : locale === "ru" ? task.titleRu : task.title) || task.title
                            const Icon = primary ? Flag : ShieldCheck
                            return (
                                <article key={task.id} className={`flex flex-col rounded-2xl border p-5 sm:p-6 ${primary ? "border-sky-400/45 bg-[#10203a]" : "border-slate-700 bg-[#101827]"}`}>
                                    <div className="mb-4 flex items-center gap-3">
                                        <Icon size={21} className="text-sky-300" aria-hidden="true" />
                                        {primary && <span className="text-xs font-semibold text-sky-200">{t.review}</span>}
                                    </div>
                                    <h3 className="text-lg font-bold text-white">{title.replace(/^\[[^\]]+\]\s*/, "")}</h3>
                                    <p className="mb-5 mt-2 flex-1 text-sm leading-relaxed text-slate-300">{primary ? t.event : t.privacy}</p>
                                    <button type="button" onClick={() => setSelected(task)} className={`inline-flex min-h-11 items-center justify-between gap-2 rounded-xl px-4 text-sm font-bold ${primary ? "bg-sky-300 text-slate-950 hover:bg-sky-200" : "border border-slate-600 text-white hover:bg-slate-800"}`}>
                                        {primary ? t.start : t.open}<ArrowRight size={17} aria-hidden="true" />
                                    </button>
                                </article>
                            )
                        })}
                    </div>
                ) : <p className="py-5 text-sm text-slate-300">{t.empty}</p>}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-sm text-slate-300">
                    <p>{t.upgrade}</p>
                    <Link href="/pricing" className="inline-flex min-h-11 items-center gap-2 font-semibold text-sky-200 hover:underline">
                        {t.plans}<ArrowRight size={15} aria-hidden="true" />
                    </Link>
                </div>
            </div>
            {selected && (
                <TaskDialog boardId={boardId} columnId={selected.columnId} users={[]} task={selected}
                    mode="view" isDemo canManageTasks={false} hasPracticeAccess={false}
                    onClose={() => setSelected(null)} />
            )}
        </main>
    )
}
