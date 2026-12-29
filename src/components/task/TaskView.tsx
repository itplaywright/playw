"use client"

import { track } from "@vercel/analytics"

import type { CourseLanguage } from "@/db/schema"
import { useState, useRef, useEffect } from "react"
import { toast } from "sonner"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import PseudoVideoPlayer from "./PseudoVideoPlayer"
import { resolveTaskDraft } from "@/lib/task-draft"
import CodeEditor from "@/components/editor/Monaco"
import { MONACO_ASSET_ROOT } from "@/lib/monaco-assets"
import { Link } from "@/i18n/routing"
import { useTranslations, useLocale } from "next-intl"
import { CheckCircle2, Clock, Terminal, BookOpen, ShieldCheck, MessageSquare, X, Info, Code2, AlertTriangle, ArrowRight, RotateCcw, Copy, ChevronDown } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { saveQuizCompletion } from "@/app/[locale]/tasks/actions"

interface TaskViewProps {
    courseLanguage?: CourseLanguage
    starterVariants?: string[]
    task: {
        id: number
        trackId?: number | null
        title: string
        description: string
        initialCode: string
        type: "code" | "quiz"
        options?: string[] | null
        correctAnswer?: string | null
        videoUrl?: string | null
        order?: number | null
        numbering?: string | null
        taskQuestions?: {
            id: number
            text: string
            options: string[]
            correctAnswer: string
            explanation?: string
        }[]
    }
    isProduction: boolean
    isDemoFinal?: boolean
    showDemoUpgrade?: boolean
    passedDemoFinal?: boolean
    quizAlreadyPassed?: boolean
    nextTask?: { id: number; title: string; locked?: boolean } | null
    nextTaskLabel?: string
    submission?: {
        id: number
        status: "pending" | "reviewed" | "rejected"
        mentorFeedback: string | null
        createdAt: string | Date
        isSeen: boolean
        code: string
    } | null
    hasAiReview?: boolean
    trackInfo?: {
        trackTitle: string
        trackOrder: number
        taskIndex: number
        totalTasks: number
        numbering?: string
    } | null
}

export default function TaskView({ task, courseLanguage = "typescript", starterVariants, isProduction, isDemoFinal, showDemoUpgrade, passedDemoFinal, quizAlreadyPassed, nextTask, nextTaskLabel, submission, hasAiReview, trackInfo }: TaskViewProps) {
    const locale = useLocale()
    const t = useTranslations("TaskView")
    const searchParams = useSearchParams()
    const from = searchParams.get("from")
    const origin = from === "theory" || from === "cabinet" || from === "cabinet-overview" ? from : null
    const backHref = origin === "theory" ? "/theory"
        : origin === "cabinet" ? "/cabinet?tab=submissions"
        : origin === "cabinet-overview" ? "/cabinet?tab=overview"
        : task.trackId ? `/dashboard?trackId=${task.trackId}` : "/dashboard"
    const dashboardText = useTranslations("Dashboard")
    const nextTaskHref = nextTask?.locked ? "/pricing" : nextTask
        ? `/tasks/${nextTask.id}${origin ? `?from=${origin}` : ""}`
        : ""
    const [code, setCode] = useState(submission?.code || task.initialCode)
    const draftBeingRestored = useRef<string | null>(null)
    const draftKey = `task_draft_${task.id}`

    // Restore autosaved draft (or latest submission) on mount / task change
    useEffect(() => {
        let stored: string | null = null
        try {
            stored = localStorage.getItem(draftKey)
        } catch (e) {
            console.error("Failed to read draft from localStorage:", e)
        }
        const restored = resolveTaskDraft(stored, submission?.code, task.initialCode, starterVariants)
        draftBeingRestored.current = restored
        setCode(restored)
    }, [draftKey, submission?.code, task.initialCode, starterVariants])

    // Autosave code changes to localStorage
    useEffect(() => {
        if (draftBeingRestored.current !== null) {
            if (draftBeingRestored.current !== code) return
            draftBeingRestored.current = null
        }
        try {
            if (code !== undefined) {
                localStorage.setItem(draftKey, code)
            }
        } catch (e) {
            console.error("Failed to autosave draft:", e)
        }
    }, [code, draftKey])
    const [activeConsoleTab, setActiveConsoleTab] = useState<"Output" | "Terminal" | "Mentor">(
        searchParams.get("tab") === "mentor" ? "Mentor" : "Output"
    )
    const [currentSubmission, setCurrentSubmission] = useState(submission)
    const [testPassedLocally, setTestPassedLocally] = useState(false)
    const [isFeedbackBannerDismissed, setIsFeedbackBannerDismissed] = useState(false)

    useEffect(() => {
        setCurrentSubmission(submission)
    }, [submission])
    const consoleRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (submission && !submission.isSeen) {
            fetch("/api/user/notifications", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ submissionId: submission.id })
            }).catch(err => console.error("Error marking as seen:", err))
        }
    }, [submission])

    const scrollToMentor = () => {
        setActiveConsoleTab("Mentor")
        setTimeout(() => {
            consoleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
        }, 100)
    }

    useEffect(() => {
        if (searchParams.get("tab") === "mentor") {
            scrollToMentor()
        }
    }, [searchParams])
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
    const [answeredQuestions, setAnsweredQuestions] = useState<Record<number, string>>({})
    const [selectedOption, setSelectedOption] = useState<string | null>(null)
    const isPlaywrightTestTask = Boolean(task.initialCode?.includes("playwright.sync_api") || task.initialCode?.includes("test(") || task.initialCode?.includes("@playwright/test") || code.includes("test("))

    const [runDetails, setRunDetails] = useState("")
    const [output, setOutput] = useState(
        task.type === "quiz"
            ? t(quizAlreadyPassed ? "quizCompleteDesc" : "quizInstruction")
            : (isPlaywrightTestTask
                ? (isProduction
                    ? t("localRunPrompt")
                    : t("readyPrompt"))
                : locale === "en"
                    ? "Click «Run Code» to execute the script and view the output in the console."
                    : locale === "ru"
                        ? "Нажмите «Запустить код», чтобы выполнить скрипт и просмотреть результат в консоли."
                        : "Натисніть «Запустити код», щоб виконати скрипт та переглянути результат у консолі.")
    )
    const [isRunning, setIsRunning] = useState(false)
    const [questionContent, setQuestionContent] = useState("")
    const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false)
    const [isSubmittingReview, setIsSubmittingReview] = useState(false)
    const [hasRunCode, setHasRunCode] = useState(false)
    const [checkedCode, setCheckedCode] = useState<string | null>(null)
    const [runFailed, setRunFailed] = useState(false)
    const canSubmitCurrentCode = checkedCode === code && !isRunning
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false)

    // AI Code Review States
    const [isReviewing, setIsReviewing] = useState(false)
    const [reviewResult, setReviewResult] = useState<string | null>(null)
    const [reviewStatus, setReviewStatus] = useState<"SAFE" | "ISSUES" | null>(null)
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false)
    const [isQuizModalOpen, setIsQuizModalOpen] = useState(false)
    const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false)

    // Use taskQuestions if present, otherwise fall back to legacy single question
    const allQuestions = (task.taskQuestions && task.taskQuestions.length > 0)
        ? task.taskQuestions
        : (task.options && task.correctAnswer ? [{
            id: -1, // Legacy marker
            text: task.type === "quiz" ? t("selectCorrectAnswer") : t("knowledgeCheck"),
            options: task.options,
            correctAnswer: task.correctAnswer,
            explanation: undefined,
        }] : []);

    const totalQuestions = allQuestions.length
    const currentQuestion = allQuestions[currentQuestionIndex]
    const isCompleted = Boolean(quizAlreadyPassed) || (totalQuestions > 0 && Object.keys(answeredQuestions).length === totalQuestions)
    const savingQuiz = useRef(false)

    const handleRun = async () => {
        setIsRunning(true)

        if (task.type === "quiz") {
            if (totalQuestions > 0 && !isCompleted) {
                if (!selectedOption) {
                    toast.error(t("selectAnswer"))
                } else {
                    handleOptionClick(selectedOption)
                }
            }
            setIsRunning(false)
            return
        }

        setRunDetails("")
        setRunFailed(false)
        setCheckedCode(null)
        setTestPassedLocally(false)
        setOutput(t("testStarting"))

        try {
            track("task_run", { task: task.id, locale })
            const run = () => fetch("/api/tasks/run", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code, taskId: task.id, locale }),
            })
            let res = await run()
            if (res.status === 401) res = await run()
            if (res.status === 401) {
                setOutput(t("runSessionRequired"))
                return
            }

            const data = await res.json()
            setRunFailed(data.status === "failed")
            if (res.ok) setHasRunCode(true)
            if (res.ok && (data.status === "passed" || data.status === "checked")) setCheckedCode(code)
            const finalOutput = data.logs || data.error || t("testDone")
            setOutput(finalOutput)
            setRunDetails(typeof data.details === "string" ? data.details : "")

            if (data.status === "passed") {
                if (res.ok) track("task_passed", { task: task.id, locale })
                setTestPassedLocally(true)
                setOutput(prev => prev + "\n\n" + t("testPassedReminder"))
            }
        } catch (err: any) {
            setOutput(t("reviewError", { msg: err.message }))
        } finally {
            setIsRunning(false)
        }
    }

    // Hotkey listener: Ctrl+Enter or Cmd+Enter to run test
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault()
                if (!isRunning && task.type === "code") {
                    handleRun()
                }
            }
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [code, isRunning, task, locale])

    const handleOptionClick = async (option: string) => {
        if (isCompleted || !currentQuestion || answeredQuestions[currentQuestion.id] || savingQuiz.current) return

        setSelectedOption(option)

        if (option === currentQuestion.correctAnswer) {
            toast.success(`✅ ${t("correct")}`)
            const newAnswered = { ...answeredQuestions, [currentQuestion.id]: option }
            if (task.type === "quiz" && currentQuestionIndex === totalQuestions - 1) {
                savingQuiz.current = true
                try {
                    if (!await saveQuizCompletion(task.id, locale, newAnswered)) {
                        toast.error(t("quizSaveFailed"))
                        return
                    }
                    window.dispatchEvent(new Event("learning-progress"))
                } catch {
                    toast.error(t("quizSaveFailed"))
                    return
                } finally {
                    savingQuiz.current = false
                }
            }
            setAnsweredQuestions(newAnswered)

            // Advance to next question after a small delay
            if (currentQuestionIndex < totalQuestions - 1) {
                setTimeout(() => {
                    setCurrentQuestionIndex(prev => prev + 1)
                    setSelectedOption(null)
                }, 1000)
            } else {
                setOutput(currentQuestion.explanation || `✅ ${t("quizCompleteDesc")}`)
            }
        } else {
            toast.error(`❌ ${t("tryAgain")}`)
        }
    }

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(code)
            toast.success(t("codeCopied"))
        } catch (err) {
            toast.error(t("codeCopyFail"))
        }
    }

    const handleSubmitQuestion = async () => {
        if (!questionContent.trim()) {
            toast.error(t("enterQuestion"))
            return
        }
        setIsSubmittingQuestion(true)
        try {
            const res = await fetch("/api/questions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ taskId: task.id, content: questionContent, codeSnapshot: code }),
            })
            if (res.ok) {
                toast.success(t("questionSent"))
                setQuestionContent("")
                setIsQuestionModalOpen(false)
            } else {
                toast.error(t("questionFail"))
            }
        } catch (err) {
            toast.error(t("sendError"))
        } finally {
            setIsSubmittingQuestion(false)
        }
    }
    
    const handleCodeReview = async () => {
        setIsReviewing(true)
        setIsReviewModalOpen(true)
        setReviewResult(null)
        try {
            const res = await fetch("/api/tasks/review", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code, taskId: task.id, locale }),
            })
            const data = await res.json()
            if (res.ok && data.review) {
                const fullText = data.review as string
                if (fullText.startsWith("STATUS: SAFE")) {
                    setReviewStatus("SAFE")
                    setReviewResult(fullText.replace("STATUS: SAFE", "").trim())
                } else if (fullText.startsWith("STATUS: ISSUES")) {
                    setReviewStatus("ISSUES")
                    setReviewResult(fullText.replace("STATUS: ISSUES", "").trim())
                } else {
                    setReviewStatus("ISSUES") // fallback
                    setReviewResult(fullText)
                }
            } else {
                setReviewResult(t("reviewError", { msg: data.error || t("reviewFail") }))
            }
        } catch (err: any) {
            setReviewResult(t("reviewError", { msg: err.message }))
        } finally {
            setIsReviewing(false)
        }
    }
    const handleSubmitForReview = async () => {
        setIsSubmittingReview(true)
        try {
            const res = await fetch("/api/tasks/submit-review", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code, taskId: task.id }),
            })
            if (res.ok) {
                const data = await res.json()
                setCurrentSubmission({
                    id: data.submissionId || Date.now(),
                    status: "pending",
                    mentorFeedback: null,
                    createdAt: new Date(),
                    isSeen: true,
                    code: code
                })
                setTestPassedLocally(false)
                toast.success(
                    locale === "en"
                        ? "Code submitted to mentor for review! You'll get the response in your dashboard and Telegram."
                        : locale === "ru"
                            ? "Код отправлен ментору на проверку! Ответ придёт в кабинет и Telegram."
                            : "Код надіслано ментору на перевірку! Відповідь прийде в кабінет та Telegram."
                )
            } else {
                const data = await res.json()
                toast.error(data.error || t("codeSendFail"))
            }
        } catch (err) {
            toast.error(t("sendError"))
        } finally {
            setIsSubmittingReview(false)
        }
    }

    return (
        <div className="flex min-h-dvh flex-col lg:h-dvh bg-background lg:overflow-hidden font-sans">
            {/* Header */}
            <header className="flex-shrink-0 min-h-14 py-2 border-b border-border bg-card/90 backdrop-blur-md flex flex-wrap items-center justify-between px-3 sm:px-6 gap-2 sm:gap-3 z-50 shadow-sm">
                {/* Left Section: Logo + Back + Task Title */}
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-shrink">
                    {/* Logo */}
                    <Link href="/dashboard" className="flex items-center gap-2 flex-shrink-0 group opacity-80 hover:opacity-100 transition-opacity">
                        <div className="w-5 h-5 rounded-md bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20 group-hover:scale-110 transition-transform">
                            <Terminal className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-foreground font-bold text-xs tracking-tight hidden md:block">IT Playwright</span>
                    </Link>

                    <div className="h-4 w-px bg-border flex-shrink-0 mx-1 sm:mx-2" />
                    
                    <Link href={backHref} aria-label={t("back")} className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-all flex-shrink-0 text-[10px] font-bold uppercase tracking-wider group">
                        <svg className="h-3 w-3 transform group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        <span className="hidden sm:inline">{t("back")}</span>
                    </Link>

                    {/* Task title + Next Task */}
                    <div className="min-w-0 flex items-center gap-2 sm:gap-3 overflow-hidden">
                        <h1 className="text-foreground text-xs font-bold truncate opacity-90">{task.title}</h1>
                        {nextTask && (
                            <>
                                <div className="h-2 w-px bg-border flex-shrink-0 hidden sm:block" />
                                <Link
                                    href={nextTaskHref}
                                    className="hidden lg:flex items-center gap-1.5 text-muted-foreground hover:text-blue-500 dark:hover:text-blue-400 transition-all flex-shrink-0 text-[10px] font-bold uppercase tracking-wider group"
                                >
                                    <span className="truncate max-w-[120px] 2xl:max-w-[220px]">{nextTask.locked ? `PRO · ${nextTask.title}` : nextTask.title}</span>
                                    <svg className="h-3 w-3 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Right Section: Action buttons */}
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    {task.type === "code" && currentSubmission?.status !== "reviewed" && (
                        <button
                            onClick={() => {
                                if (confirm(t("resetConfirm"))) {
                                    try { localStorage.removeItem(draftKey) } catch {}
                                    setCode(task.initialCode || "")
                                }
                            }}
                            className="p-2 rounded-xl text-muted-foreground hover:text-foreground border border-border/60 hover:border-border transition-colors flex-shrink-0"
                            title={t("reset")}
                        >
                            <RotateCcw className="w-4 h-4" />
                        </button>
                    )}
                    {task.type === "code" && currentSubmission?.status !== "reviewed" && (
                        <>
                            <button
                                onClick={copyToClipboard}
                                className="p-2 rounded-xl text-muted-foreground hover:text-foreground border border-border/60 hover:border-blue-500/30 transition-all flex-shrink-0"
                                title={t("copyCode")}
                            >
                                <Copy className="w-4 h-4" />
                            </button>
                            <div className="relative flex-shrink-0">
                                <button
                                    onClick={() => setIsMoreMenuOpen(v => !v)}
                                    className="px-3 py-1.5 rounded-xl text-xs font-bold border border-border/60 hover:border-border text-muted-foreground hover:text-foreground transition-all flex items-center gap-1 whitespace-nowrap"
                                >
                                    <span>{locale === "en" ? "More" : locale === "ru" ? "Ещё" : "Ще"}</span>
                                    <ChevronDown className="w-3.5 h-3.5" />
                                </button>
                                {isMoreMenuOpen && (
                                    <div
                                        onMouseLeave={() => setIsMoreMenuOpen(false)}
                                        className="absolute right-0 mt-2 w-48 rounded-2xl border border-border bg-card shadow-xl p-1.5 z-50 space-y-1"
                                    >
                                        {totalQuestions > 0 && (
                                            <button
                                                onClick={() => { setIsMoreMenuOpen(false); setIsQuizModalOpen(true) }}
                                                className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-emerald-400 hover:bg-emerald-500/10 flex items-center gap-2 transition-colors"
                                            >
                                                <span>🧠</span>
                                                <span>{t("quiz")}</span>
                                            </button>
                                        )}
                                        <button
                                            onClick={() => { setIsMoreMenuOpen(false); setIsQuestionModalOpen(true) }}
                                            className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-indigo-400 hover:bg-indigo-500/10 flex items-center gap-2 transition-colors"
                                        >
                                            <span>💬</span>
                                            <span>{t("question")}</span>
                                        </button>
                                        {hasAiReview && (
                                            <button
                                                onClick={() => { setIsMoreMenuOpen(false); handleCodeReview() }}
                                                disabled={isReviewing}
                                                className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-purple-400 hover:bg-purple-500/10 flex items-center gap-2 transition-colors disabled:opacity-50"
                                            >
                                                <span>🔍</span>
                                                <span>{t("quickCheck")}</span>
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                            <button
                                onClick={handleRun}
                                disabled={isRunning}
                                className={`px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2 flex-shrink-0 whitespace-nowrap ${isRunning
                                    ? 'bg-white/5 text-slate-600 cursor-not-allowed'
                                    : `bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/25 active:scale-95 ${!hasRunCode ? "animate-pulse" : ""}`
                                    }`}
                                title="Запустити перевірку (Ctrl + Enter)"
                            >
                                <span>{isRunning ? "⏳" : "▶"}</span>
                                <span>{isRunning ? t("checking") : (isPlaywrightTestTask ? t("runTest") : (t.has("runCode") ? t("runCode") : "Запустити код"))}</span>
                                <span className="hidden md:inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/25 text-white/80">Ctrl+↵</span>
                            </button>
                        </>
                    )}
                    {task.type === "code" && currentSubmission?.status === "reviewed" && (
                        <span className="px-3 py-1 rounded-xl text-xs font-black bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center gap-1.5 shadow-sm whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t("statusReviewed")}
                        </span>
                    )}
                    {task.type === "code" && currentSubmission?.status !== "reviewed" && (
                        <button
                            onClick={handleSubmitForReview}
                            disabled={isSubmittingReview || currentSubmission?.status === "pending" || !canSubmitCurrentCode}
                            title={!canSubmitCurrentCode ? t("runBeforeSubmission") : undefined}
                            className={`px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-sm flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap ${
                                currentSubmission?.status === "pending"
                                    ? 'bg-amber-500/15 border border-amber-500/30 text-amber-400 cursor-not-allowed'
                                    : isSubmittingReview || !canSubmitCurrentCode
                                        ? 'bg-secondary/60 border border-border text-muted-foreground cursor-not-allowed opacity-60'
                                        : currentSubmission?.status === "rejected"
                                            ? 'bg-rose-600 text-white hover:bg-rose-500 shadow-lg shadow-rose-600/25'
                                            : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/20'
                            }`}
                        >
                            {isSubmittingReview ? (
                                t("sending")
                            ) : currentSubmission?.status === "pending" ? (
                                locale === "en" ? "Sent ✓" : locale === "ru" ? "Отправлено ✓" : "Надіслано ✓"
                            ) : currentSubmission?.status === "rejected" ? (
                                `⚠️ ${t("submitFixesBtn")}`
                            ) : (
                                t("sendToMentor")
                            )}
                        </button>
                    )}
                    {nextTask && (currentSubmission?.status === "pending" || currentSubmission?.status === "reviewed") && (
                        <Link
                            href={nextTaskHref}
                            className="px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/25 transition-all flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap"
                        >
                            {nextTask.locked ? dashboardText("levelOneProContinuation") : t("nextTask")}
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <div className="flex flex-col lg:flex-row flex-1 lg:min-h-0 lg:overflow-hidden">
                {/* Left/Top: Description */}
                <div className="w-full lg:w-1/2 max-h-[40dvh] lg:max-h-none lg:h-full overflow-y-auto border-b lg:border-b-0 lg:border-r border-border p-0 prose prose-slate dark:prose-invert prose-code:before:content-none prose-code:after:content-none prose-sm lg:prose-base max-w-none bg-card custom-scrollbar relative">
                    {/* Sticky Header for Theory */}
                    <div className="sticky top-0 z-20 bg-card/95 backdrop-blur-md px-4 lg:px-8 py-4 border-b border-border flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.1)]">
                                <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h2 className="text-foreground text-sm font-black m-0 tracking-tight uppercase">
                                {t("theoryAndTask")}
                            </h2>
                        </div>
                        {trackInfo ? (
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 uppercase tracking-wider">
                                    {trackInfo.trackTitle} • {t("lessonProgress", { current: trackInfo.taskIndex, total: trackInfo.totalTasks })}
                                </span>
                            </div>
                        ) : (
                            <span className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase opacity-70">
                                {t("lessonOrder", { order: task.order || task.id })}
                            </span>
                        )}
                    </div>

                    <div className="p-4 lg:p-8 pt-4 lg:pt-6">
                        {/* Course Rule Guidance Pill */}
                        {task.type === "code" && currentSubmission?.status !== "reviewed" && (
                            <div className="mb-6 p-4 rounded-2xl bg-blue-500/[0.06] border border-blue-500/20 flex items-start gap-3 not-prose">
                                <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-500 dark:text-blue-400 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                                    💡
                                </div>
                                <div className="text-xs text-muted-foreground leading-relaxed">
                                    {locale === "en" ? (
                                        <>
                                            <span className="font-bold text-foreground">Completion rule:</span> Write the autotest, run it with (<kbd className="px-1.5 py-0.5 rounded bg-background border border-border text-[10px] font-mono">Ctrl+Enter</kbd>), and then be sure to submit the code to the mentor for review. A task counts toward the course only after mentor approval!
                                        </>
                                    ) : locale === "ru" ? (
                                        <>
                                            <span className="font-bold text-foreground">Правило прохождения:</span> Напишите автотест, проверьте его раннером (<kbd className="px-1.5 py-0.5 rounded bg-background border border-border text-[10px] font-mono">Ctrl+Enter</kbd>), после чего обязательно отправьте код ментору на проверку. Задание засчитывается в курс только после одобрения ментором!
                                        </>
                                    ) : (
                                        <>
                                            <span className="font-bold text-foreground">Правило проходження:</span> Напишіть автотест, перевірте його раннером (<kbd className="px-1.5 py-0.5 rounded bg-background border border-border text-[10px] font-mono">Ctrl+Enter</kbd>), після чого обов'язково надішліть код ментору на перевірку. Завдання зараховується в курс лише після схвалення ментором!
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                        {/* Mentor Feedback Banner */}
                        {submission && !submission.isSeen && !isFeedbackBannerDismissed && (
                            <div className={`mb-8 p-6 rounded-[2rem] border animate-in slide-in-from-top duration-700 relative overflow-hidden ${currentSubmission?.status === 'reviewed'
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                : submission.status === 'rejected'
                                    ? 'bg-red-500/10 border-red-500/20 text-red-400'
                                    : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                                }`}>
                                <button 
                                    onClick={() => setIsFeedbackBannerDismissed(true)}
                                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-all opacity-50 hover:opacity-100"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${currentSubmission?.status === 'reviewed' ? 'bg-emerald-500 text-white' : submission.status === 'rejected' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
                                            <ShieldCheck className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-black uppercase tracking-widest leading-none mb-1">{t("mentorFeedback")}</h3>
                                            <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest">{t("status")}: {submission.status === "reviewed" ? t("statusPassed") : submission.status === "rejected" ? t("statusFixes") : t("statusPending")}</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={scrollToMentor}
                                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all text-[10px] font-black uppercase tracking-widest text-white underline underline-offset-4"
                                    >
                                        {t("details")}
                                    </button>
                                </div>
                                {submission.status === 'rejected' && (
                                    <p className="text-xs font-medium leading-relaxed opacity-90">{t("mentorReviewedFeedback")}</p>
                                )}
                                {currentSubmission?.status === 'reviewed' && (
                                    <p className="text-xs font-medium leading-relaxed opacity-90">{t("mentorApproved")}</p>
                                )}
                            </div>
                        )}
                        {/* Ukrainian Voiceover Player */}
                        {task.videoUrl && (
                            <div className="not-prose mt-2 mb-8">
                                <PseudoVideoPlayer
                                    videoUrl={task.videoUrl!}
                                    initialCode={task.initialCode}
                                    title={task.title}
                                />
                            </div>
                        )}

                        <div className="markdown-content">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                    pre({ children }) {
                                        return <>{children}</>
                                    },
                                    code({ node, className, children, ...props }: any) {
                                        const match = /language-(\w+)/.exec(className || '');
                                        const codeText = String(children).trim();
                                        const cleanKeyword = codeText.replace(/[()]/g, '');
                                        const hasNewline = String(children).includes('\n');
                                        const isInline = !match && !hasNewline;

                                        // Special case for interactive keywords
                                        if (isInline && KEYWORD_HINTS[cleanKeyword]) {
                                            const hintKey = `kw_${cleanKeyword}_hint` as any;
                                            const descKey = `kw_${cleanKeyword}_desc` as any;
                                            const hintText = t.has(hintKey) ? t(hintKey) : KEYWORD_HINTS[cleanKeyword].hint;
                                            const descText = t.has(descKey) ? t(descKey) : KEYWORD_HINTS[cleanKeyword].description;
                                            return (
                                                <InteractiveKeyword 
                                                    keyword={codeText} 
                                                    hint={hintText}
                                                    description={descText}
                                                    syntaxHintLabel={t("syntaxHint")}
                                                />
                                            );
                                        }

                                        if (isInline) {
                                            return <code className="whitespace-normal [overflow-wrap:anywhere] bg-blue-500/10 px-1 rounded text-blue-600 dark:text-blue-400 font-mono" {...props}>{children}</code>
                                        }
                                        return (
                                            <div className="border border-border rounded-xl overflow-hidden shadow-2xl my-6">
                                                <div className="bg-secondary flex items-center justify-between px-4 py-2 border-b border-border">
                                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                                        {match ? t("exampleCodeLang", { lang: match[1] }) : t("exampleCode")}
                                                    </span>
                                                    <div className="flex gap-1">
                                                        <div className="w-2 h-2 rounded-full bg-red-500/50" />
                                                        <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
                                                        <div className="w-2 h-2 rounded-full bg-green-500/50" />
                                                    </div>
                                                </div>
                                                <code className="block whitespace-pre-wrap [overflow-wrap:anywhere] bg-card p-4 text-sm font-mono text-foreground" {...props}>
                                                    {children}
                                                </code>
                                            </div>
                                        )
                                    }
                                }}
                            >
                                {(task.description || "").replace(/^##\s*\?+️?\s*/gm, '## 🎯 ')}
                            </ReactMarkdown>
                        </div>

                    </div>
                </div>

                {/* Right/Bottom: Editor or Quiz Feedback */}
                <div className="w-full lg:w-1/2 min-w-0 lg:h-full flex flex-col bg-background">
                    {task.type === "code" ? (
                        <>
                            {/* Editor Tab Bar */}
                            <div className="flex-shrink-0 flex items-center justify-between px-4 py-2 bg-secondary/50 border-b border-border select-none">
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-card text-foreground text-xs font-bold border border-border shadow-sm">
                                        <span className="text-blue-500 font-mono font-extrabold text-[11px]">{courseLanguage === "csharp" ? "C#" : courseLanguage === "python" ? "PY" : "TS"}</span>
                                        <span className="tracking-tight">{courseLanguage === "csharp" ? "Solution.cs" : courseLanguage === "python" ? "solution.py" : isDemoFinal ? "solution.mts" : "active.spec.ts"}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5 text-[10px] text-muted-foreground font-medium">
                                    <span className="hidden sm:inline">Playwright</span>
                                    <span className="hidden sm:inline">•</span>
                                    <span className="font-mono text-blue-500 dark:text-blue-400 font-bold">{courseLanguage === "csharp" ? "C# · .NET 10" : courseLanguage === "python" ? "Python" : "TypeScript"}</span>
                                </div>
                            </div>
                            <div className="relative h-[44dvh] min-h-64 overflow-hidden lg:h-auto lg:flex-1 lg:min-h-0">
                                <link rel="preload" as="script" href={MONACO_ASSET_ROOT + "/vs/loader.js"} />
                                <div className="absolute inset-0">
                                    <CodeEditor
                                        language={courseLanguage}
                                        starterCode={task.initialCode}
                                        value={code}
                                        onChange={(val) => setCode(val || "")}
                                    />
                                </div>
                            </div>
                            {showDemoUpgrade && (testPassedLocally || passedDemoFinal) && (
                                <aside role="status" className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-emerald-500/20 bg-emerald-500/10 px-4 py-3">
                                    <div className="max-w-lg">
                                        <p className="text-sm font-bold">{isDemoFinal ? t("demoFinalComplete") : t("testPassedReminder")}</p>
                                        <p className="text-xs text-muted-foreground">{isDemoFinal ? t("demoFinalNext") : nextTask?.title}</p>
                                    </div>
                                    <Link href="/pricing" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                                        {t("demoFinalPro")} <ArrowRight aria-hidden="true" className="size-3.5" />
                                    </Link>
                                </aside>
                            )}
                            {/* Pro Console Tabs */}
                            <div 
                                ref={consoleRef} 
                                className={`border-t border-border bg-background flex flex-col transition-all duration-300 ${
                                    activeConsoleTab === "Mentor"
                                        ? "h-64 lg:h-80"
                                        : activeConsoleTab === "Output"
                                            ? "h-56 lg:h-80 lg:max-h-[55%]"
                                            : "h-40 lg:h-48"
                                }`}
                            >
                                <div className="flex shrink-0 items-center overflow-x-auto px-1 sm:px-4 border-b border-border bg-secondary/50">
                                    {[{ id: "Output", label: t("outputTab") }, { id: "Terminal", label: t("terminalTab") }, { id: "Mentor", label: t("mentorTab") }].map(({ id: tab, label }) => (
                                        <button
                                            key={tab}
                                            onClick={() => setActiveConsoleTab(tab as any)}
                                            className={`shrink-0 px-2 sm:px-4 py-3 text-[10px] font-bold uppercase tracking-widest transition-all border-b-2 relative ${activeConsoleTab === tab
                                                ? "text-blue-600 dark:text-blue-500 border-blue-600 dark:border-blue-500"
                                                : "text-muted-foreground border-transparent hover:text-foreground"
                                                }`}
                                        >
                                            {tab}
                                            {tab === "Mentor" && currentSubmission && (
                                                <div className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${currentSubmission?.status === 'reviewed' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                                            )}
                                        </button>
                                    ))}
                                    <div className="flex-1" />
                                    <div className="flex gap-1.5 opacity-50">
                                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                                    </div>
                                </div>
                                {activeConsoleTab === "Output" && runFailed && (
                                    <div className="shrink-0 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2">
                                        <button
                                            type="button"
                                            onClick={() => setIsQuestionModalOpen(true)}
                                            className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-lg bg-amber-300 px-3 py-2 text-start text-sm font-bold text-slate-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                                        >
                                            <MessageSquare className="size-4 shrink-0" aria-hidden="true" />
                                            {t("askMentorForHelp")}
                                        </button>
                                    </div>
                                )}
                                <div className="min-h-0 flex-1 p-4 font-mono text-xs lg:text-sm overflow-y-auto custom-scrollbar">
                                    {activeConsoleTab === "Mentor" ? (
                                        <div className="space-y-4 font-sans">
                                            {!currentSubmission ? (
                                                <div className="text-muted-foreground text-center py-4">{t("noSubmission")}</div>
                                            ) : (
                                                <div className={`border border-border rounded-2xl overflow-hidden shadow-2xl ${
                                                    currentSubmission?.status === 'reviewed' ? 'bg-emerald-500/5' : 
                                                    currentSubmission.status === 'rejected' ? 'bg-red-500/5' : 
                                                    'bg-amber-500/5'
                                                }`}>
                                                    <div className="flex items-center justify-between p-4 border-b border-border bg-secondary/30">
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-2 h-2 rounded-full ${currentSubmission?.status === 'reviewed' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : currentSubmission.status === 'rejected' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]'}`} />
                                                            <span className="text-[10px] font-black uppercase tracking-widest text-foreground">{t("statusLabel", { status: currentSubmission.status })}</span>
                                                        </div>
                                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{new Date(currentSubmission.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                    
                                                    <div className="p-6">
                                                        {currentSubmission.mentorFeedback ? (
                                                            <>
                                                                <div className="mb-4 flex items-center gap-2 pb-4 border-b border-border">
                                                                    <MessageSquare className="w-4 h-4 text-blue-500" />
                                                                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t("mentorComments")}</span>
                                                                </div>
                                                                <div className="prose prose-slate dark:prose-invert prose-sm max-w-none">
                                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                                        {currentSubmission.mentorFeedback}
                                                                    </ReactMarkdown>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <div className="text-muted-foreground text-sm leading-relaxed italic text-center py-4">
                                                                {t("awaitingFeedback")}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <>
                                            <pre className="text-foreground/80 whitespace-pre-wrap leading-relaxed font-mono text-xs">
                                                {activeConsoleTab === "Output" ? (output || t("consoleReady")) : t("terminalActive")}
                                            </pre>
                                            {activeConsoleTab === "Output" && runDetails && (
                                                <details className="mt-3 text-sm text-muted-foreground">
                                                    <summary className="w-fit cursor-pointer py-1 hover:text-foreground">
                                                        {t("outputDetails")}
                                                    </summary>
                                                    <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">
                                                        {runDetails}
                                                    </pre>
                                                </details>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col bg-gradient-to-b from-background to-secondary/20 overflow-y-auto custom-scrollbar">
                            {!isCompleted && currentQuestion ? (
                               <div className="p-8 lg:p-12 max-w-2xl mx-auto w-full space-y-8 animate-in mt-1">
                                    <div className="bg-card border border-border p-10 rounded-[2.5rem] relative overflow-hidden backdrop-blur-3xl shadow-xl">
                                        {/* Background accent */}
                                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 blur-[80px] rounded-full" />
                                        
                                        <div className="relative z-10">
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-black text-sm shadow-xl shadow-blue-500/20">
                                                    {currentQuestionIndex + 1}
                                                </div>
                                                <div className="space-y-0.5">
                                                    <span className="block text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{t("questionOf", { current: currentQuestionIndex + 1, total: totalQuestions })}</span>
                                                    <div className="flex gap-1">
                                                        {allQuestions.map((_, i) => (
                                                            <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i === currentQuestionIndex ? 'w-4 bg-blue-500' : i < currentQuestionIndex ? 'w-2 bg-emerald-500' : 'w-2 bg-secondary'}`} />
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <h3 className="text-2xl lg:text-3xl font-black text-foreground leading-[1.15] tracking-tight">{currentQuestion.text}</h3>
                                        </div>
                                    </div>

                                    <div className="grid gap-4">
                                        {currentQuestion.options.map((option, index) => (
                                            <button
                                                key={index}
                                                onClick={() => handleOptionClick(option)}
                                                className={`w-full text-left p-6 rounded-3xl border-2 transition-all duration-300 transform active:scale-[0.98] group relative overflow-hidden ${selectedOption === option
                                                    ? (option === currentQuestion.correctAnswer ? "bg-emerald-500/10 border-emerald-500 shadow-2xl shadow-emerald-500/10" : "bg-red-500/10 border-red-500 shadow-2xl shadow-red-500/10")
                                                    : "bg-card border-border hover:border-blue-500/50 hover:bg-secondary/50"
                                                    }`}
                                            >
                                                <div className="flex items-center gap-5 relative z-10">
                                                    <div className={`w-6 h-6 rounded-xl border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300 ${selectedOption === option
                                                        ? (option === currentQuestion.correctAnswer ? "border-emerald-500 bg-emerald-500" : "border-red-500 bg-red-500")
                                                        : "border-border group-hover:border-blue-500/50"
                                                        }`}>
                                                        {selectedOption === option && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                                                    </div>
                                                    <span className={`text-[17px] font-bold tracking-tight transition-colors ${selectedOption === option ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>
                                                        {option}
                                                    </span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="flex-1 flex items-center justify-center p-8 text-center">
                                    <div className="max-w-md">
                                        <div className="text-6xl mb-6">{output.includes("✅") ? "🎉" : (output.includes("❌") ? "🤔" : "📝")}</div>
                                        <h2 className="text-3xl font-extrabold text-foreground mb-4 tracking-tight">
                                            {isCompleted ? t("greatJob") : (output.includes("✅") ? t("correct") : t("tryAgain"))}
                                        </h2>
                                        <div className="text-muted-foreground font-medium text-lg mb-8">{output}</div>
                                        {isCompleted && (
                                            <div className="space-y-4 animate-in slide-in-from-bottom-4 fade-in duration-500">
                                                <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold bg-emerald-500/10 py-3 px-6 rounded-2xl border border-emerald-500/20">
                                                    <span>{t("knowledgeConfirmed")}</span>
                                                    <CheckCircle2 className="w-5 h-5" />
                                                </div>
                                                {nextTask && (
                                                    <Link href={nextTaskHref} className="block w-full bg-blue-600 text-white shadow-xl shadow-blue-600/30 px-8 py-4 rounded-2xl font-black hover:bg-blue-500 transition-all transform hover:scale-[1.02] active:scale-[0.98] uppercase tracking-wider">
                                                        {nextTask.locked ? dashboardText("levelOneProContinuation") : nextTaskLabel || t("nextTask")}
                                                    </Link>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Code Review Modal */}
            {
                isReviewModalOpen && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="bg-card w-full max-w-3xl max-h-[85vh] flex flex-col rounded-3xl border border-border shadow-2xl overflow-hidden">
                            <div className="flex items-center justify-between p-6 border-b border-border bg-gradient-to-r from-purple-500/10 to-indigo-500/5">
                                <div className="flex items-center gap-3">
                                    <div className="text-2xl">🔍</div>
                                    <div>
                                        <h2 className="text-xl font-bold text-foreground tracking-tight">{t("codeReview")}</h2>
                                        <p className="text-xs text-purple-600 dark:text-purple-300 font-medium tracking-wide uppercase">{t("autoAnalysis")}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsReviewModalOpen(false)}
                                    className="p-2 bg-secondary hover:bg-secondary/80 text-muted-foreground hover:text-foreground rounded-full transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="p-6 md:p-8 overflow-y-auto prose prose-invert prose-sm md:prose-base max-w-none flex-1">
                                {isReviewing ? (
                                    <div className="flex flex-col items-center justify-center p-12 text-center h-full space-y-6 relative overflow-hidden">
                                        <div className="absolute inset-0 pointer-events-none z-0">
                                            <div className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-40 animate-scan shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
                                        </div>
                                        <div className="text-6xl animate-bounce relative z-10">🤔</div>
                                        <div className="space-y-2 relative z-10">
                                            <h3 className="text-xl font-bold text-white">{t("analyzingCode")}</h3>
                                            <p className="text-slate-400 text-sm">{t("analyzingHint")}</p>
                                        </div>
                                        <div className="flex gap-1.5 mt-4 relative z-10">
                                            <div className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                                            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                                            <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="relative animate-in fade-in slide-in-from-bottom-2 duration-500">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {reviewResult || t("noResult")}
                                        </ReactMarkdown>
                                    </div>
                                )}
                            </div>

                            {!isReviewing && (
                                <div className="p-4 border-t border-white/10 bg-[#0f172a] text-center">
                                    <button
                                        onClick={() => setIsReviewModalOpen(false)}
                                        className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-lg shadow-purple-600/20 active:scale-95"
                                    >
                                        {reviewStatus === "SAFE" ? t("thanksSafe") : t("thanksIssues")}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )
            }

            {/* Quiz Modal */}
            {
                isQuizModalOpen && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="bg-card w-full max-w-2xl flex flex-col rounded-3xl border border-border shadow-2xl overflow-hidden">
                            <div className="flex items-center justify-between p-6 border-b border-border bg-gradient-to-r from-emerald-500/10 to-teal-500/5">
                                <div className="flex items-center gap-3">
                                    <div className="text-2xl">🧠</div>
                                    <div>
                                        <h2 className="text-xl font-bold text-foreground tracking-tight">{t("knowledgeCheck")}</h2>
                                        <p className="text-xs text-emerald-300 font-medium tracking-wide uppercase">{t("progress", { done: Object.keys(answeredQuestions).length, total: totalQuestions })}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsQuizModalOpen(false)}
                                    className="p-2 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-full transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto max-h-[60vh] custom-scrollbar">
                                <div className="p-8">
                                    {!isCompleted && currentQuestion ? (
                                        <div className="space-y-8">
                                            <h3 className="text-xl font-bold text-white leading-tight">{currentQuestion.text}</h3>
                                            <div className="grid gap-3">
                                                {currentQuestion.options.map((option, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={() => handleOptionClick(option)}
                                                        className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 ${selectedOption === option
                                                            ? (option === currentQuestion.correctAnswer ? "bg-emerald-500/10 border-emerald-500 text-white" : "bg-red-500/10 border-red-500 text-white")
                                                            : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20 text-slate-300"
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <div className={`w-2 h-2 rounded-full ${selectedOption === option ? (option === currentQuestion.correctAnswer ? 'bg-emerald-500' : 'bg-red-500') : 'bg-white/20'}`} />
                                                            <span className="font-medium">{option}</span>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="py-8 text-center">
                                            <div className="text-5xl mb-4">🏆</div>
                                            <h3 className="text-2xl font-bold text-white mb-2">{t("quizComplete")}</h3>
                                            <p className="text-slate-400">{t("quizCompleteDesc")}</p>
                                            {currentQuestion?.explanation && <p className="mt-3 text-sm text-slate-300">{currentQuestion.explanation}</p>}
                                            {nextTask && nextTaskLabel && (
                                                <Link href={nextTaskHref} className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-500">
                                                    {nextTaskLabel}
                                                </Link>
                                            )}
                                            <button 
                                                onClick={() => setIsQuizModalOpen(false)}
                                                className="mt-8 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-8 rounded-xl transition-all"
                                            >
                                                {t("thanksUnderstood")}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Question Modal */}
            {
                isQuestionModalOpen && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="bg-[#0f172a] w-full max-w-lg flex flex-col rounded-3xl border border-white/10 shadow-2xl overflow-hidden p-8">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center">
                                        <MessageSquare className="w-6 h-6 text-indigo-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-white tracking-tight">{t("askQuestion")}</h2>
                                        <p className="text-[10px] text-indigo-400 font-bold tracking-widest uppercase">{t("mentorWillReview")}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsQuestionModalOpen(false)}
                                    className="p-2 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            
                            <textarea
                                value={questionContent}
                                onChange={(e) => setQuestionContent(e.target.value)}
                                placeholder={t("questionPlaceholder")}
                                className="w-full h-40 bg-white/5 border border-white/10 rounded-2xl p-6 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none mb-6 placeholder-slate-600"
                            />
                            
                            <button
                                onClick={handleSubmitQuestion}
                                disabled={isSubmittingQuestion}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 active:scale-[0.98] disabled:opacity-50 uppercase tracking-widest text-xs"
                            >
                                {isSubmittingQuestion ? t("sendingQuestion") : t("sendToMentorBtn")}
                            </button>
                        </div>
                    </div>
                )
            }
        </div>
    )
}

const KEYWORD_HINTS: Record<string, { hint: string, description: string }> = {
    "test": {
        hint: "test('назва', async ({ page }) => { ... });",
        description: "Основна функція для визначення нового тесту в Playwright."
    },
    "expect": {
        hint: "await expect(page.locator('.status')).toHaveText('Done');",
        description: "Використовується для перевірки очікуваних результатів (тверджень)."
    },
    "goto": {
        hint: "await page.goto('https://example.com');",
        description: "Навігація за вказаною URL-адресою в поточному браузерному контексті."
    },
    "click": {
        hint: "await page.click('button#submit');",
        description: "Емуляція кліка по елементу, знайденому за селектором."
    },
    "locator": {
        hint: "const element = page.locator('.my-class');",
        description: "Пошук та створення об'єкта елемента для подальших дій."
    },
    "fill": {
        hint: "await page.fill('input[name=\"user\"]', 'My Name');",
        description: "Введення тексту в поля вводу (input, textarea)."
    },
    "toHaveText": {
        hint: "await expect(element).toHaveText('Success');",
        description: "Перевірка, чи містить елемент вказаний текст."
    },
    "beforeEach": {
        hint: "test.beforeEach(async ({ page }) => { ... });",
        description: "Код, який буде виконуватися перед кожним тестом у файлі."
    },
    "describe": {
        hint: "test.describe('Група тестів', () => { ... });",
        description: "Групування кількох пов'язаних тестів у спільний блок."
    },
    "async": {
        hint: "async ({ page }) => { ... }",
        description: "Ключове слово для оголошення асинхронної функції."
    },
    "await": {
        hint: "await page.goto('/');",
        description: "Команда дочекатися завершення асинхронної дії (Promise)."
    }
};

function InteractiveKeyword({ keyword, hint, description, syntaxHintLabel }: { keyword: string, hint: string, description: string, syntaxHintLabel?: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const codeRef = useRef<HTMLElement>(null);
    const [coords, setCoords] = useState<{ top: number, left: number } | null>(null);

    const updateCoords = () => {
        if (!codeRef.current) return;
        const rect = codeRef.current.getBoundingClientRect();
        const tooltipWidth = 320;
        let left = rect.left + rect.width / 2 - tooltipWidth / 2;
        if (left < 16) left = 16;
        if (typeof window !== "undefined" && left + tooltipWidth > window.innerWidth - 16) {
            left = window.innerWidth - tooltipWidth - 16;
        }
        let top = rect.top - 12;
        if (top < 160) {
            top = rect.bottom + 12;
        }
        setCoords({ top, left });
    };

    const handleOpen = () => {
        updateCoords();
        setIsOpen(true);
    };

    return (
        <span className="relative inline-block">
            <code 
                ref={codeRef}
                onClick={() => {
                    if (isOpen) {
                        setIsOpen(false);
                    } else {
                        handleOpen();
                    }
                }}
                onMouseEnter={handleOpen}
                onMouseLeave={() => setIsOpen(false)}
                className="bg-blue-500/10 hover:bg-blue-500/20 px-2 py-0.5 rounded border border-blue-500/20 text-blue-400 font-mono cursor-help transition-all group relative"
            >
                {keyword}
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
            </code>
            
            <AnimatePresence>
                {isOpen && coords && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        style={{
                            position: "fixed",
                            top: coords.top < (codeRef.current?.getBoundingClientRect().top || 0) ? undefined : coords.top,
                            bottom: coords.top < (codeRef.current?.getBoundingClientRect().top || 0) && typeof window !== "undefined" ? (window.innerHeight - coords.top) : undefined,
                            left: coords.left,
                        }}
                        className="z-[99999] w-80 p-5 glass-card-premium border border-blue-500/30 rounded-2xl shadow-2xl not-prose flex flex-col gap-4 antialiased pointer-events-none"
                    >
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 p-2.5 rounded-xl bg-blue-500/20 border border-blue-500/20 shadow-inner">
                                <Code2 className="w-4 h-4 text-blue-400" />
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col gap-1">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400/80">{syntaxHintLabel || "Syntax Hint"}</span>
                                <div className="text-sm font-bold text-white leading-5">
                                    {description}
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-black/40 rounded-xl p-3 border border-white/5 overflow-hidden">
                            <code className="text-[11px] font-mono text-emerald-400 whitespace-nowrap overflow-x-auto block custom-scrollbar py-1 leading-normal">
                                {hint}
                            </code>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </span>
    );
}
