"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { useLocale } from "next-intl"
import { X, ChevronRight, ChevronLeft, HelpCircle, Sparkles, Compass, Layers, BookOpen, BarChart2, Play } from "lucide-react"

const TOUR_STORAGE_KEY = "dashboard_tour_completed_v1"

const tourCopy = {
    uk: {
        replayBtn: "Гід по платформі",
        skip: "Пропустити",
        back: "Назад",
        next: "Далі",
        finish: "Розпочати навчання",
        stepOf: (cur: number, total: number) => `Крок ${cur} з ${total}`,
        steps: [
            {
                title: "Ласкаво просимо на платформу!",
                desc: "Короткий гід допоможе вам швидко зорієнтуватися, де знаходяться уроки, практика, проєкти та ваш прогрес.",
                hint: "Ліва панель — це ваш навігатор по всіх рівнях курсу.",
                icon: "sparkles",
            },
            {
                title: "Рівні курсу та поточний доступ",
                desc: "У лівій панелі відображаються всі рівні від Level 0 до Level 10, ваш поточний тариф (Demo / Pro) та загальний прогрес курсу.",
                hint: "Натисніть на будь-який відкритий рівень, щоб побачити його уроки.",
                icon: "layers",
            },
            {
                title: "Швидкий старт і рекомендований урок",
                desc: "У верхній картці дашборду завжди є кнопка «Рекомендовано для тебе» — вона одразу відкриває наступне завдання, на якому ви зупинилися.",
                hint: "Натисніть на неї, щоб почати практику без зайвих пошуків.",
                icon: "play",
            },
            {
                title: "4 кроки навчання",
                desc: "Кожен урок складається з теорії, практики в редакторі (Ctrl+Enter для перевірки), відправки ментору та отримання фідбеку.",
                hint: "Не забувайте натискати «Відправити ментору», щоб завдання зарахувалося.",
                icon: "book",
            },
            {
                title: "Верхнє меню: Проєкти, Співбесіда, Кабінет",
                desc: "У верхній навігації ви можете перейти в Теорію, реальні Jira-проєкти, тренажер технічної співбесіди, а також у «Мій кабінет» і «Фінанси».",
                hint: "Ви завжди можете відкрити цей гід повторно через кнопку «Гід по платформі».",
                icon: "bar",
            },
        ],
    },
    ru: {
        replayBtn: "Гид по платформе",
        skip: "Пропустить",
        back: "Назад",
        next: "Далее",
        finish: "Начать обучение",
        stepOf: (cur: number, total: number) => `Шаг ${cur} из ${total}`,
        steps: [
            {
                title: "Добро пожаловать на платформу!",
                desc: "Короткий гид поможет вам быстро сориентироваться, где находятся уроки, практика, проекты и ваш прогресс.",
                hint: "Левая панель — это ваш навигатор по всем уровням курса.",
                icon: "sparkles",
            },
            {
                title: "Уровни курса и текущий доступ",
                desc: "В левой панели отображаются все уровни от Level 0 до Level 10, ваш текущий тариф (Demo / Pro) и общий прогресс курса.",
                hint: "Нажмите на любой открытый уровень, чтобы увидеть его уроки.",
                icon: "layers",
            },
            {
                title: "Быстрый старт и рекомендуемый урок",
                desc: "В верхней карточке дашборда всегда есть кнопка «Рекомендовано для тебя» — она сразу открывает следующее задание, на котором вы остановились.",
                hint: "Нажмите на неё, чтобы начать практику без лишних поисков.",
                icon: "play",
            },
            {
                title: "4 шага обучения",
                desc: "Каждый урок состоит из теории, практики в редакторе (Ctrl+Enter для проверки), отправки ментору и получения фидбека.",
                hint: "Не забывайте нажимать «Отправить ментору», чтобы задание засчиталось.",
                icon: "book",
            },
            {
                title: "Верхнее меню: Проекты, Собеседование, Кабинет",
                desc: "В верхней навигации вы можете перейти в Теорию, реальные Jira-проекты, тренажёр технического собеседования, а также в «Мой кабинет» и «Финансы».",
                hint: "Вы всегда можете открыть этот гид повторно через кнопку «Гид по платформе».",
                icon: "bar",
            },
        ],
    },
    en: {
        replayBtn: "Platform Guide",
        skip: "Skip",
        back: "Back",
        next: "Next",
        finish: "Start Learning",
        stepOf: (cur: number, total: number) => `Step ${cur} of ${total}`,
        steps: [
            {
                title: "Welcome to the Platform!",
                desc: "This quick interactive guide will help you find lessons, coding practice, real projects, and your progress.",
                hint: "The left sidebar is your main navigator across all course levels.",
                icon: "sparkles",
            },
            {
                title: "Course Levels & Current Access",
                desc: "In the left sidebar, you can see all levels from Level 0 to Level 10, your current plan (Demo / Pro), and overall course progress.",
                hint: "Click any unlocked level to view its lessons.",
                icon: "layers",
            },
            {
                title: "Quick Start & Recommended Lesson",
                desc: "The top dashboard card always highlights your next recommended lesson so you can jump right back into practice.",
                hint: "Click the arrow button on the card to start immediately.",
                icon: "play",
            },
            {
                title: "4-Step Learning Flow",
                desc: "Each lesson follows 4 steps: Theory -> Code Practice (Ctrl+Enter to test) -> Submit to Mentor -> Feedback & Approval.",
                hint: "Remember to click 'Submit to Mentor' so your task counts toward progress.",
                icon: "book",
            },
            {
                title: "Top Menu: Projects, Interview, Dashboard",
                desc: "Use the top navigation bar to switch between Theory, Jira Projects, Mock Interviews, My Dashboard, and Finance.",
                hint: "You can replay this guide anytime using the 'Platform Guide' button.",
                icon: "bar",
            },
        ],
    },
}

function StepIcon({ name }: { name: string }) {
    switch (name) {
        case "layers":
            return <Layers className="w-6 h-6 text-blue-400" />
        case "play":
            return <Play className="w-6 h-6 text-emerald-400" />
        case "book":
            return <BookOpen className="w-6 h-6 text-amber-400" />
        case "bar":
            return <BarChart2 className="w-6 h-6 text-purple-400" />
        default:
            return <Sparkles className="w-6 h-6 text-blue-400" />
    }
}

export default function DashboardTour({ guideSlot }: { guideSlot: HTMLDivElement | null }) {
    const locale = useLocale()
    const t = tourCopy[locale as keyof typeof tourCopy] || tourCopy.uk
    const [isOpen, setIsOpen] = useState(false)
    const [step, setStep] = useState(0)

    useEffect(() => {
        try {
            const done = localStorage.getItem(TOUR_STORAGE_KEY)
            if (!done) {
                const timer = setTimeout(() => setIsOpen(true), 600)
                return () => clearTimeout(timer)
            }
        } catch {
            // ignore storage errors
        }
    }, [])

    const closeTour = () => {
        setIsOpen(false)
        setStep(0)
        try {
            localStorage.setItem(TOUR_STORAGE_KEY, "1")
        } catch {
            // ignore
        }
    }

    const current = t.steps[step]
    const isLast = step === t.steps.length - 1

    const restartTour = () => {
        setStep(0)
        setIsOpen(true)
    }

    return (
        <>
            {guideSlot && createPortal(
                <button
                    type="button"
                    onClick={restartTour}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-bold tracking-wide text-muted-foreground transition-colors hover:bg-secondary/50 hover:text-foreground"
                >
                    <HelpCircle className="w-4 h-4 text-blue-500" />
                    {t.replayBtn}
                </button>,
                guideSlot
            )}
            <button
                type="button"
                onClick={restartTour}
                className="fixed bottom-5 left-5 z-40 inline-flex lg:hidden items-center gap-2 px-3.5 py-2 rounded-full bg-card/90 backdrop-blur-md border border-border hover:border-blue-500/40 text-xs font-bold text-muted-foreground hover:text-foreground shadow-lg transition-all"
                title={t.replayBtn}
            >
                <HelpCircle className="w-4 h-4 text-blue-500" />
                <span className="hidden sm:inline">{t.replayBtn}</span>
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 md:p-8 shadow-2xl space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-bold text-blue-400">
                                <Compass className="w-3.5 h-3.5" />
                                {t.stepOf(step + 1, t.steps.length)}
                            </div>
                            <button
                                onClick={closeTour}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
                                aria-label={t.skip}
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="w-12 h-12 rounded-2xl bg-secondary/70 border border-border flex items-center justify-center">
                                <StepIcon name={current.icon} />
                            </div>
                            <h2 className="text-xl font-black text-foreground">{current.title}</h2>
                            <p className="text-sm text-muted-foreground leading-relaxed">{current.desc}</p>
                            <div className="p-3.5 rounded-2xl bg-blue-500/5 border border-blue-500/20 text-xs text-blue-300 font-medium">
                                💡 {current.hint}
                            </div>
                        </div>

                        {/* Progress dots */}
                        <div className="flex items-center gap-1.5">
                            {t.steps.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setStep(idx)}
                                    className={`h-1.5 rounded-full transition-all ${
                                        idx === step ? "w-6 bg-blue-500" : "w-1.5 bg-border hover:bg-muted-foreground/50"
                                    }`}
                                />
                            ))}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-border">
                            <button
                                onClick={closeTour}
                                className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                            >
                                {t.skip}
                            </button>
                            <div className="flex items-center gap-2">
                                {step > 0 && (
                                    <button
                                        onClick={() => setStep(s => s - 1)}
                                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-secondary/60 transition-colors"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                        {t.back}
                                    </button>
                                )}
                                <button
                                    onClick={() => {
                                        if (isLast) closeTour()
                                        else setStep(s => s + 1)
                                    }}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition-all"
                                >
                                    {isLast ? t.finish : t.next}
                                    {!isLast && <ChevronRight className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
