"use client"

import type { CourseLanguage } from "@/db/schema"

import React, { useState, useEffect, useRef } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import {
    Mic, MicOff, Send, Award, Sparkles, CheckCircle2, AlertTriangle, ArrowRight, RotateCcw,
    ChevronRight, BookOpen, Clock, User, BarChart2, HelpCircle, Layers, Check, Copy, Flame,
    Briefcase, UserCheck, Code2, GraduationCap, X
} from "lucide-react"
import { toast } from "sonner"
import KnowledgeMatrix from "./KnowledgeMatrix"
import LiveCodingChallenge from "./LiveCodingChallenge"

interface QuestionData {
    order: number
    category: string
    questionEn: string
    questionUk?: string
    questionRu?: string
}

interface EvaluationData {
    score: number
    evaluationEn: string
    evaluationUk?: string
    evaluationRu?: string
    mistakesEn?: string
    mistakesUk?: string
    mistakesRu?: string
    idealAnswerEn?: string
    idealAnswerUk?: string
    idealAnswerRu?: string
}

interface FinalReportData {
    totalScore: number
    readinessLevel: string
    summaryEn: string
    summaryUk?: string
    summaryRu?: string
    strengths: string[]
    improvements: string[]
}

interface InterviewSessionHistory {
    id: string
    roleLevel: string
    status: string
    totalScore: number | null
    createdAt: string | Date
    feedback?: any
}

interface Props {
    locale: string
    courseLanguage?: CourseLanguage
    userName: string
    initialHistory: InterviewSessionHistory[]
    hasInterviewAccess?: boolean
    isDemo?: boolean
    hasMentorReview?: boolean
}

export default function InterviewClient({
    locale,
    courseLanguage = "typescript",
    userName,
    initialHistory,
    hasInterviewAccess = true,
    isDemo = false,
    hasMentorReview = false
}: Props) {
    const t = useTranslations("Interview")
    const isDemoUser = Boolean(isDemo || !hasInterviewAccess)

    // State machine: 'setup' | 'interviewing' | 'completed'
    const [viewMode, setViewMode] = useState<'setup' | 'interviewing' | 'completed'>('setup')
    const [mainTab, setMainTab] = useState<'interview' | 'matrix' | 'coding'>('interview')
    const [selectedLevel, setSelectedLevel] = useState<'junior' | 'middle' | 'senior'>('junior')
    const [sessionId, setSessionId] = useState<string | null>(null)
    const [history, setHistory] = useState<InterviewSessionHistory[]>(initialHistory)
    const [showUpgradeModal, setShowUpgradeModal] = useState(false)
    const [isDemoSession, setIsDemoSession] = useState<boolean>(isDemoUser)

    // Active session state
    const [currentQuestion, setCurrentQuestion] = useState<QuestionData | null>(null)
    const [totalQuestions, setTotalQuestions] = useState(isDemoUser ? 2 : 5)
    const [questionLang, setQuestionLang] = useState<'en' | 'uk' | 'ru'>('en')
    const [studentAnswer, setStudentAnswer] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [currentEvaluation, setCurrentEvaluation] = useState<EvaluationData | null>(null)
    const [nextQuestionPending, setNextQuestionPending] = useState<QuestionData | null>(null)
    const [finalReport, setFinalReport] = useState<FinalReportData | null>(null)
    const [allReviewedQuestions, setAllReviewedQuestions] = useState<any[]>([])

    // Voice recognition (Speech to Text)
    const [isRecording, setIsRecording] = useState(false)
    const recognitionRef = useRef<any>(null)
    const [copiedAnswer, setCopiedAnswer] = useState(false)
    const [isSendingReportToMentor, setIsSendingReportToMentor] = useState(false)
    const [hasSentReportToMentor, setHasSentReportToMentor] = useState(false)
    const [showReportModal, setShowReportModal] = useState(false)
    const [mentorNotes, setMentorNotes] = useState("")

    const sendReportToMentor = async () => {
        if (!finalReport) return
        if (isDemoSession || !hasMentorReview) {
            setShowReportModal(false)
            setShowUpgradeModal(true)
            toast.error(locale === 'en' ? "Mentor review is available in PRO and B2B plans." : (locale === 'ru' ? "Проверка ментором доступна на тарифах PRO и B2B." : "Перевірка ментором доступна у підписці PRO та B2B."))
            return
        }
        setIsSendingReportToMentor(true)
        try {
            const res = await fetch("/api/interview/send-to-mentor", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "interview_report",
                    title: `${selectedLevel.toUpperCase()} QA Technical Interview`,
                    roleLevel: selectedLevel,
                    sessionId: sessionId,
                    score: finalReport.totalScore,
                    details: finalReport,
                    candidateNotes: mentorNotes.trim()
                })
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to send")

            setHasSentReportToMentor(true)
            setShowReportModal(false)
            toast.success(locale === 'en' ? "Report sent to platform mentor!" : (locale === 'ru' ? "Отчёт отправлен ментору платформы!" : "Звіт надіслано ментору платформи!"))
        } catch (e: any) {
            toast.error(locale === 'ru' ? "Не удалось отправить отчёт ментору." : locale === 'uk' ? "Не вдалося надіслати звіт ментору." : "Failed to send report.")
        } finally {
            setIsSendingReportToMentor(false)
        }
    }

    useEffect(() => {
        if (typeof window !== "undefined") {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
            if (SpeechRecognition) {
                const recognition = new SpeechRecognition()
                recognition.continuous = true
                recognition.interimResults = true
                recognition.lang = questionLang === 'en' ? 'en-US' : (questionLang === 'ru' ? 'ru-RU' : 'uk-UA')

                recognition.onresult = (event: any) => {
                    let transcript = ""
                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        transcript += event.results[i][0].transcript
                    }
                    setStudentAnswer(prev => prev + " " + transcript)
                }

                recognition.onerror = () => {
                    setIsRecording(false)
                }

                recognition.onend = () => {
                    setIsRecording(false)
                }

                recognitionRef.current = recognition
            }
        }
    }, [questionLang])

    const toggleSpeechRecognition = () => {
        if (!recognitionRef.current) {
            toast.error(locale === 'en' ? "Voice input not supported in this browser." : (locale === 'ru' ? "Этот браузер не поддерживает голосовой ввод." : "Голосове введення не підтримується у цьому браузері."))
            return
        }

        if (isRecording) {
            recognitionRef.current.stop()
            setIsRecording(false)
        } else {
            try {
                recognitionRef.current.lang = questionLang === 'en' ? 'en-US' : (questionLang === 'ru' ? 'ru-RU' : 'uk-UA')
                recognitionRef.current.start()
                setIsRecording(true)
                toast.success(locale === 'en' ? "Listening... Speak now." : (locale === 'ru' ? "Микрофон включён. Говорите." : "Мікрофон увімкнено... Говоріть."))
            } catch (err) {
                setIsRecording(false)
            }
        }
    }

    const startInterview = async () => {
        setIsSubmitting(true)
        try {
            const res = await fetch("/api/interview/start", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ roleLevel: selectedLevel })
            })

            if (res.status === 403) {
                setShowUpgradeModal(true)
                return
            }

            if (!res.ok) throw new Error("Failed to start")
            const data = await res.json()

            setSessionId(data.sessionId)
            setCurrentQuestion(data.currentQuestion)
            setTotalQuestions(data.totalQuestions || (isDemoUser ? 2 : 5))
            setIsDemoSession(data.isDemoSession ?? isDemoUser)
            setStudentAnswer("")
            setCurrentEvaluation(null)
            setNextQuestionPending(null)
            setFinalReport(null)
            setAllReviewedQuestions([])
            setQuestionLang('en') // English by default
            setViewMode('interviewing')
        } catch {
            toast.error(locale === 'en' ? "Error starting session" : (locale === 'ru' ? "Не удалось начать собеседование." : "Помилка при старті інтерв'ю"))
        } finally {
            setIsSubmitting(false)
        }
    }

    const submitAnswer = async () => {
        if (!studentAnswer.trim()) {
            toast.error(locale === 'en' ? "Please formulate your answer before submitting." : (locale === 'ru' ? "Введите ответ перед отправкой." : "Будь ласка, введіть вашу відповідь перед відправкою."))
            return
        }

        if (isRecording && recognitionRef.current) {
            recognitionRef.current.stop()
            setIsRecording(false)
        }

        setIsSubmitting(true)
        try {
            const res = await fetch("/api/interview/answer", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionId,
                    questionOrder: currentQuestion?.order,
                    studentAnswer
                })
            })

            if (!res.ok) throw new Error("Evaluation error")
            const data = await res.json()

            setCurrentEvaluation(data.evaluation)

            if (data.isFinished) {
                if (data.isDemoSession !== undefined) {
                    setIsDemoSession(data.isDemoSession)
                }
                setFinalReport(data.finalReport)
                setAllReviewedQuestions(data.allQuestions || [])
                setNextQuestionPending(null)
            } else {
                setNextQuestionPending(data.nextQuestion)
            }
        } catch {
            toast.error(locale === 'en' ? "Failed to evaluate answer." : (locale === 'ru' ? "Не удалось оценить ответ." : "Помилка при оцінці відповіді."))
        } finally {
            setIsSubmitting(false)
        }
    }

    const proceedToNextQuestion = () => {
        if (nextQuestionPending) {
            setCurrentQuestion(nextQuestionPending)
            setNextQuestionPending(null)
            setCurrentEvaluation(null)
            setStudentAnswer("")
            setQuestionLang('en') // reset to English for next question
        } else if (finalReport) {
            setViewMode('completed')
            // Refresh history
            fetch("/api/interview/history")
                .then(r => r.json())
                .then(d => { if (d.history) setHistory(d.history) })
                .catch(() => {})
        }
    }

    const copyIdealAnswer = (text: string) => {
        navigator.clipboard.writeText(text)
        setCopiedAnswer(true)
        setTimeout(() => setCopiedAnswer(false), 2000)
        toast.success(locale === 'en' ? "Copied to clipboard!" : (locale === 'ru' ? "Скопировано!" : "Скопійовано!"))
    }

    // Question text in selected language
    const displayedQuestionText = questionLang === 'en'
        ? currentQuestion?.questionEn
        : questionLang === 'uk'
            ? (currentQuestion?.questionUk || currentQuestion?.questionEn)
            : (currentQuestion?.questionRu || currentQuestion?.questionEn)

    // Feedback in user's UI language
    const getEvaluationText = (ev: EvaluationData) => {
        if (locale === 'uk') return ev.evaluationUk || ev.evaluationEn
        if (locale === 'ru') return ev.evaluationRu || ev.evaluationEn
        return ev.evaluationEn
    }

    const getMistakesText = (ev: EvaluationData) => {
        if (locale === 'uk') return ev.mistakesUk || ev.mistakesEn
        if (locale === 'ru') return ev.mistakesRu || ev.mistakesEn
        return ev.mistakesEn
    }

    const getIdealAnswerText = (ev: EvaluationData) => {
        if (questionLang === 'uk') return ev.idealAnswerUk || ev.idealAnswerEn
        if (questionLang === 'ru') return ev.idealAnswerRu || ev.idealAnswerEn
        return ev.idealAnswerEn
    }

    return (
        <div className="flex flex-col min-h-screen bg-[#020617] text-white font-sans relative overflow-x-hidden pb-16">
            {/* Mesh Background */}
            <div className="mesh-gradient-container pointer-events-none">
                <div className="mesh-blob mesh-blob-1" />
                <div className="mesh-blob mesh-blob-2" />
                <div className="mesh-blob mesh-blob-3" />
            </div>

            <div className="relative z-10 w-full max-w-[1750px] 2xl:max-w-[1900px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
                {/* Mode Switcher Tabs */}
                {viewMode === 'setup' && (
                    <div className="flex items-center justify-center">
                        <div className="inline-flex flex-wrap items-center justify-center p-1.5 rounded-2xl bg-white/[0.04] border border-white/10 shadow-lg backdrop-blur-md gap-2">
                            <button
                                type="button"
                                onClick={() => setMainTab('interview')}
                                className={`px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${
                                    mainTab === 'interview'
                                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25"
                                        : "text-slate-400 hover:text-white"
                                }`}
                            >
                                <Briefcase className="w-4 h-4" />
                                <span>{locale === 'en' ? "1. Live Interview" : (locale === 'ru' ? "1. Собеседование" : "1. Співбесіда")}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMainTab('matrix')}
                                className={`px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${
                                    mainTab === 'matrix'
                                        ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-purple-500/25"
                                        : "text-slate-400 hover:text-white"
                                }`}
                            >
                                <Layers className="w-4 h-4" />
                                <span>{locale === 'en' ? "2. Knowledge Matrix" : (locale === 'ru' ? "2. Матрица знаний" : "2. Матриця знань")}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMainTab('coding')}
                                className={`px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${
                                    mainTab === 'coding'
                                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md shadow-purple-500/25"
                                        : "text-slate-400 hover:text-white"
                                }`}
                            >
                                <Code2 className="w-4 h-4" />
                                <span>{locale === 'en' ? "3. Live Coding Challenge" : (locale === 'ru' ? "3. Лайв-кодинг" : "3. Лайв-кодинг")}{courseLanguage === "csharp" ? " · C#" : courseLanguage === "python" ? " · Python" : ""}</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* 3. LIVE CODING CHALLENGE TAB */}
                {viewMode === 'setup' && mainTab === 'coding' && (
                    <LiveCodingChallenge
                        key={courseLanguage}
                        language={courseLanguage}
                        locale={locale}
                        hasInterviewAccess={hasInterviewAccess}
                        isDemo={isDemoUser}
                        hasMentorReview={hasMentorReview}
                    />
                )}

                {/* 2. KNOWLEDGE MATRIX / FLASHCARDS TAB */}
                {viewMode === 'setup' && mainTab === 'matrix' && (
                    <KnowledgeMatrix locale={locale} isDemo={isDemoUser} courseLanguage={courseLanguage} />
                )}

                {/* 1. SETUP / HOME SCREEN */}
                {viewMode === 'setup' && mainTab === 'interview' && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        {/* Demo Trial Banner */}
                        {isDemoUser && (
                            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-blue-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg shadow-amber-500/5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                                        <Sparkles className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                                                {locale === 'en' ? "Demo Trial" : (locale === 'ru' ? "Демо-доступ" : "Демо-доступ")}
                                            </span>
                                            <h4 className="text-sm font-bold text-white">
                                                {locale === 'en' ? "2 Trial Questions & View-Only Mode" : (locale === 'ru' ? "2 пробных вопроса и режим просмотра" : "2 пробних питання та режим перегляду")}
                                            </h4>
                                        </div>
                                        <p className="text-xs text-slate-300">
                                            {locale === 'en'
                                                ? "Test the technical interviewer with 2 real questions, explore the Knowledge Matrix, and preview Live Coding tasks. Upgrade to PRO for full 5+ questions and mentor review."
                                                : (locale === 'ru'
                                                    ? "Попробуйте собеседование на 2 реальных вопросах, изучайте Матрицу знаний и Лайв-кодинг. Для полных 5+ вопросов и проверки ментором перейдите на PRO."
                                                    : "Спробуйте технічну співбесіду на 2 реальних питаннях, переглядайте Матрицю знань та Лайв-кодинг. Для повної співбесіди на 5+ питань та перевірки ментором підключіть PRO.")}
                                        </p>
                                    </div>
                                </div>
                                <Link
                                    href="/pricing"
                                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-black text-xs shadow-md shadow-amber-500/20 whitespace-nowrap text-center transition-all flex items-center justify-center gap-1.5 flex-shrink-0"
                                >
                                    <span>{locale === 'en' ? "Upgrade to PRO" : (locale === 'ru' ? "Перейти к тарифам" : "Перейти до тарифів")}</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        )}
                        {/* Hero Header */}
                        <div className="p-8 sm:p-10 rounded-3xl glass-card-premium border border-white/10 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                                <div className="space-y-3 max-w-2xl">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold">
                                        <Briefcase className="w-4 h-4" />
                                        <span>Technical Interview Simulator</span>
                                    </div>
                                    <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                                        {locale === 'en' && "Technical Interview & Skills Assessment"}
                                        {locale === 'uk' && "Технічна співбесіда та оцінка кваліфікації"}
                                        {locale === 'ru' && "Техническое собеседование и оценка квалификации"}
                                    </h1>
                                    <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                                        {locale === 'en' && "Practice real interview questions asked at top tech companies. Questions are presented in authentic English with instant Ukrainian and Russian translations, reviewed according to enterprise automation standards."}
                                        {locale === 'uk' && "Тренуйтеся відповідати на реальні запитання топ-компаній. Запитання подаються професійною англійською мовою з миттєвим перекладом, а ваші відповіді оцінюються за критеріями реального технічного інтерв'ю."}
                                        {locale === 'ru' && "Тренируйтесь отвечать на реальные вопросы топ-компаний. Вопросы подаются на профессиональном английском языке с моментальным переводом, а ваши ответы оцениваются по критериям реального технического интервью."}
                                    </p>
                                </div>
                                <div className="flex-shrink-0">
                                    <div className="w-20 h-20 rounded-3xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shadow-lg shadow-blue-500/10">
                                        <Award className="w-10 h-10 text-blue-400" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Grade Level Selection */}
                        <div className="p-8 rounded-3xl glass-card-premium border border-white/10 shadow-xl space-y-6">
                            <div>
                                <h2 className="text-xl font-bold text-white mb-1">
                                    {locale === 'en' ? "1. Select Target Seniority Level" : (locale === 'ru' ? "1. Выберите желаемый грейд" : "1. Оберіть бажаний грейд")}
                                </h2>
                                <p className="text-slate-400 text-xs">
                                    {locale === 'en' ? "Questions and criteria will adapt to the expected depth for this level." : (locale === 'ru' ? "Вопросы и критерии адаптируются под ожидаемую глубину грейда." : "Запитання та критерії оцінки адаптуються під очікувану глибину рівня.")}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* JUNIOR */}
                                <button
                                    type="button"
                                    onClick={() => setSelectedLevel('junior')}
                                    className={`p-6 rounded-2xl border text-left transition-all duration-300 relative overflow-hidden ${
                                        selectedLevel === 'junior'
                                            ? "bg-blue-600/15 border-blue-500 ring-2 ring-blue-500/30 shadow-lg shadow-blue-500/10"
                                            : "bg-white/[0.02] border-white/5 hover:border-white/20 hover:bg-white/[0.04]"
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                            Junior Level
                                        </span>
                                        {selectedLevel === 'junior' && <CheckCircle2 className="w-5 h-5 text-blue-400" />}
                                    </div>
                                    <h3 className="text-base font-bold text-white mb-1">Junior QA Automation</h3>
                                    <p className="text-slate-400 text-xs leading-relaxed">
                                        {locale === 'en' ? "Core Playwright locators, auto-waiting, basic assertions, browser contexts, and trace debugging." : (locale === 'ru' ? "Локаторы Playwright, auto-waiting, базовые ассерты, изоляция сессий и дебаг." : "Локатори Playwright, auto-waiting, базові асершни, ізоляція сесій та дебаг.")}
                                    </p>
                                </button>

                                {/* MIDDLE */}
                                <button
                                    type="button"
                                    onClick={() => setSelectedLevel('middle')}
                                    className={`p-6 rounded-2xl border text-left transition-all duration-300 relative overflow-hidden ${
                                        selectedLevel === 'middle'
                                            ? "bg-blue-600/15 border-blue-500 ring-2 ring-blue-500/30 shadow-lg shadow-blue-500/10"
                                            : "bg-white/[0.02] border-white/5 hover:border-white/20 hover:bg-white/[0.04]"
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-400 border border-blue-500/30">
                                            Middle Level
                                        </span>
                                        {selectedLevel === 'middle' && <CheckCircle2 className="w-5 h-5 text-blue-400" />}
                                    </div>
                                    <h3 className="text-base font-bold text-white mb-1">Middle QA Automation</h3>
                                    <p className="text-slate-400 text-xs leading-relaxed">
                                        {locale === 'en' ? "Page Object Model, custom fixtures, storageState, network route mocking, and API request context." : (locale === 'ru' ? "Архитектура POM, кастомные фикстуры, storageState, мокирование сети и API тесты." : "Архітектура POM, кастомні фікстури, storageState, мокування мережі та API тести.")}
                                    </p>
                                </button>

                                {/* SENIOR */}
                                <button
                                    type="button"
                                    onClick={() => setSelectedLevel('senior')}
                                    className={`p-6 rounded-2xl border text-left transition-all duration-300 relative overflow-hidden ${
                                        selectedLevel === 'senior'
                                            ? "bg-blue-600/15 border-blue-500 ring-2 ring-blue-500/30 shadow-lg shadow-blue-500/10"
                                            : "bg-white/[0.02] border-white/5 hover:border-white/20 hover:bg-white/[0.04]"
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-purple-500/20 text-purple-400 border border-purple-500/30">
                                            Senior Level
                                        </span>
                                        {selectedLevel === 'senior' && <CheckCircle2 className="w-5 h-5 text-blue-400" />}
                                    </div>
                                    <h3 className="text-base font-bold text-white mb-1">Senior / Lead QA</h3>
                                    <p className="text-slate-400 text-xs leading-relaxed">
                                        {locale === 'en' ? "CI/CD matrix sharding, flakiness root-cause analysis, custom reporters, Docker, visual regression." : (locale === 'ru' ? "Масштабирование CI/CD, шардинг, борьба с flakiness, кастомные репортеры и Docker." : "Масштабування CI/CD, шардинг, боротьба з flakiness, кастомні репортери та Docker.")}
                                    </p>
                                </button>
                            </div>

                            {/* Action CTA */}
                            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/5">
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <Clock className="w-4 h-4 text-blue-400" />
                                    <span>
                                        {isDemoUser ? "2" : "5"}{" "}
                                        {locale === 'en'
                                            ? `technical questions • ~${isDemoUser ? "3-5" : "10-15"} minutes`
                                            : (locale === 'ru'
                                                ? `технических вопроса • ~${isDemoUser ? "3-5" : "10-15"} минут`
                                                : `технічних питання • ~${isDemoUser ? "3-5" : "10-15"} хвилин`)}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={startInterview}
                                    className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm shadow-xl shadow-blue-600/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    <span>
                                        {isDemoUser
                                            ? (locale === 'en' ? "Start Demo Interview (2 questions)" : (locale === 'ru' ? "Пройти демо-собеседование (2 вопроса)" : "Пройти демо-співбесіду (2 питання)"))
                                            : (locale === 'en' ? "Start Technical Interview" : (locale === 'ru' ? "Начать собеседование" : "Розпочати співбесіду"))}
                                    </span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Recent History */}
                        {history.length > 0 && (
                            <div className="p-8 rounded-3xl glass-card-premium border border-white/10 shadow-xl space-y-4">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <BarChart2 className="w-5 h-5 text-blue-400" />
                                    <span>{locale === 'en' ? "Your Past Interview Sessions" : (locale === 'ru' ? "История ваших собеседований" : "Історія ваших співбесід")}</span>
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {history.map(s => (
                                        <div key={s.id} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                                    {s.roleLevel}
                                                </span>
                                                <span className="text-[10px] text-slate-500">
                                                    {new Date(s.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div className="flex items-baseline justify-between pt-1">
                                                <span className="text-xs text-slate-400">Score:</span>
                                                <span className={`text-lg font-black ${
                                                    (s.totalScore || 0) >= 80 ? "text-emerald-400" : (s.totalScore || 0) >= 60 ? "text-amber-400" : "text-slate-400"
                                                }`}>
                                                    {s.totalScore !== null ? `${s.totalScore}/100` : "In Progress"}
                                                </span>
                                            </div>
                                            {s.feedback?.readinessLevel && (
                                                <p className="text-[11px] text-slate-300 font-medium truncate">
                                                    {s.feedback.readinessLevel}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* 2. ACTIVE INTERVIEWING SCREEN */}
                {viewMode === 'interviewing' && currentQuestion && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        {/* Progress Header */}
                        <div className="p-4 rounded-2xl glass-card-premium border border-white/10 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase bg-blue-500/20 text-blue-400 border border-blue-500/30">
                                    {selectedLevel.toUpperCase()}
                                </span>
                                <span className="text-xs font-bold text-slate-300">
                                    {locale === 'en' ? "Question" : (locale === 'ru' ? "Вопрос" : "Питання")} {currentQuestion.order} {locale === 'en' ? "of" : (locale === 'ru' ? "из" : "з")} {totalQuestions}
                                </span>
                                {isDemoSession && (
                                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                                        {locale === 'en' ? "Demo (2 Questions)" : (locale === 'ru' ? "Демо (2 вопроса)" : "Демо (2 питання)")}
                                    </span>
                                )}
                            </div>

                            {/* Progress bar */}
                            <div className="flex-1 max-w-xs hidden sm:block">
                                <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                                        style={{ width: `${(currentQuestion.order / totalQuestions) * 100}%` }}
                                    />
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setViewMode('setup')}
                                className="text-xs text-slate-400 hover:text-white transition-colors"
                            >
                                {locale === 'en' ? "Exit Interview" : (locale === 'ru' ? "Завершить" : "Завершити")}
                            </button>
                        </div>

                        {/* Question Box */}
                        <div className="p-6 sm:p-8 rounded-3xl glass-card-premium border border-white/10 shadow-xl space-y-5">
                            {/* Category & Language Toggle */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
                                <div className="inline-flex items-center gap-2 text-xs font-bold text-blue-400">
                                    <Layers className="w-3.5 h-3.5" />
                                    <span>{currentQuestion.category}</span>
                                </div>

                                {/* Language Switcher for Question */}
                                <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/5 gap-1">
                                    <button
                                        type="button"
                                        onClick={() => setQuestionLang('en')}
                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                                            questionLang === 'en' ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
                                        }`}
                                    >
                                        🇬🇧 English (Original)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setQuestionLang('uk')}
                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                                            questionLang === 'uk' ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
                                        }`}
                                    >
                                        {locale === 'en' ? "🇺🇦 Translation (UA)" : (locale === 'ru' ? "🇺🇦 Перевод (UA)" : "🇺🇦 Переклад (UA)")}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setQuestionLang('ru')}
                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                                            questionLang === 'ru' ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
                                        }`}
                                    >
                                        {locale === 'en' ? "🇷🇺 Translation (RU)" : (locale === 'ru' ? "🇷🇺 Перевод (RU)" : "🇷🇺 Перевод (RU)")}
                                    </button>
                                </div>
                            </div>

                            {/* Question Content */}
                            <div className="space-y-2">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0 mt-0.5" title="Lead Interviewer">
                                        <UserCheck className="w-4 h-4" />
                                    </div>
                                    <h2 className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                                        {displayedQuestionText}
                                    </h2>
                                </div>
                            </div>

                            {/* Student Answer Form */}
                            {!currentEvaluation && (
                                <div className="space-y-3 pt-2">
                                    <div className="relative">
                                        <textarea
                                            value={studentAnswer}
                                            onChange={e => setStudentAnswer(e.target.value)}
                                            rows={6}
                                            placeholder={
                                                locale === 'en'
                                                    ? "Type your answer here in English or your native language. Mention core mechanisms, best practices, or architectural reasoning..."
                                                    : (locale === 'ru'
                                                        ? "Введите ваш ответ здесь. Опишите механизмы, лучшие практики или архитектурный подход..."
                                                        : "Введіть вашу відповідь тут. Опишіть механізми, найкращі практики чи архітектурний підхід...")
                                            }
                                            className="w-full p-4 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all font-sans leading-relaxed resize-y"
                                        />

                                        {/* Mic dictation button */}
                                        <button
                                            type="button"
                                            onClick={toggleSpeechRecognition}
                                            className={`absolute bottom-3 right-3 p-2 rounded-xl transition-all ${
                                                isRecording
                                                    ? "bg-red-500 text-white animate-pulse"
                                                    : "bg-white/10 hover:bg-white/20 text-slate-300"
                                            }`}
                                            title="Voice dictation"
                                        >
                                            {isRecording ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                                        </button>
                                    </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <p className="text-[11px] text-slate-500">
                                            {locale === 'en' ? "Tip: You can answer in English, Ukrainian, or Russian. Your answer is evaluated against enterprise automation standards." : (locale === 'ru' ? "Подсказка: Вы можете отвечать на русском или английском. Ответ оценивается по стандартам реального технического интервью." : "Підказка: Ви можете відповідати українською чи англійською. Відповідь оцінюється за стандартами реального технічного інтерв'ю.")}
                                        </p>

                                        <button
                                            type="button"
                                            disabled={isSubmitting || !studentAnswer.trim()}
                                            onClick={submitAnswer}
                                            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    <span>{locale === 'en' ? "Reviewing answer..." : (locale === 'ru' ? "Проверка ответа..." : "Перевірка відповіді...")}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Send className="w-3.5 h-3.5" />
                                                    <span>{locale === 'en' ? "Submit Answer" : (locale === 'ru' ? "Отправить ответ" : "Відповісти")}</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Evaluation Box (Appears after answer submitted) */}
                            {currentEvaluation && (
                                <div className="space-y-5 pt-4 border-t border-white/10 animate-in fade-in duration-300">
                                    {/* Score Banner */}
                                    <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                                        currentEvaluation.score >= 80
                                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                            : currentEvaluation.score >= 60
                                                ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                                                : "bg-red-500/10 border-red-500/30 text-red-400"
                                    }`}>
                                        <div className="flex items-center gap-3">
                                            <Award className="w-6 h-6" />
                                            <div>
                                                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Question Score</p>
                                                <p className="text-xl font-black">{currentEvaluation.score} / 100</p>
                                            </div>
                                        </div>
                                        <span className="text-xs font-bold">
                                            {currentEvaluation.score >= 80 ? "Excellent" : currentEvaluation.score >= 60 ? "Solid Answer" : "Needs Review"}
                                        </span>
                                    </div>

                                    {/* AI Feedback */}
                                    <div className="space-y-3">
                                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-1">
                                            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                                                {locale === 'en' ? "Interviewer Feedback & Key Strengths:" : (locale === 'ru' ? "Фидбек интервьюера:" : "Фідбек від інтерв'юера:")}
                                            </p>
                                            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                                                {getEvaluationText(currentEvaluation)}
                                            </p>
                                        </div>

                                        {currentEvaluation.mistakesEn && currentEvaluation.mistakesEn !== "None." && (
                                            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-1">
                                                <p className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                                                    <AlertTriangle className="w-3.5 h-3.5" />
                                                    <span>{locale === 'en' ? "Missing Points or Gaps:" : (locale === 'ru' ? "Чего не хватило или что исправить:" : "Чого не вистачило або що виправити:")}</span>
                                                </p>
                                                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                                                    {getMistakesText(currentEvaluation)}
                                                </p>
                                            </div>
                                        )}

                                        {/* Ideal Model Answer */}
                                        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    <span>{locale === 'en' ? "Ideal Model Answer:" : (locale === 'ru' ? "Эталонный ответ на собеседовании:" : "Еталонна відповідь на співбесіді:")}</span>
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => copyIdealAnswer(getIdealAnswerText(currentEvaluation) || "")}
                                                    className="p-1 rounded text-slate-400 hover:text-white transition-colors"
                                                    title="Copy"
                                                >
                                                    {copiedAnswer ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                                </button>
                                            </div>
                                            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                                                {getIdealAnswerText(currentEvaluation)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Next Question CTA */}
                                    <div className="pt-2 flex justify-end">
                                        <button
                                            type="button"
                                            onClick={proceedToNextQuestion}
                                            className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                                        >
                                            <span>{nextQuestionPending ? (locale === 'en' ? "Next Question" : (locale === 'ru' ? "Следующий вопрос" : "Наступне питання")) : (locale === 'en' ? "View Final Report" : (locale === 'ru' ? "Итоговый отчет" : "Отримати підсумковий звіт"))}</span>
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* 3. COMPLETED INTERVIEW PERFORMANCE REPORT */}
                {viewMode === 'completed' && finalReport && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        {/* Demo Completion Banner */}
                        {isDemoSession && (
                            <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-purple-500/15 border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-2xl shadow-amber-500/5">
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2">
                                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black uppercase tracking-wider">
                                            {locale === 'en' ? "Demo Interview Finished" : (locale === 'ru' ? "Демо-собеседование завершено" : "Демо-співбесіду завершено")}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-black text-white">
                                        {locale === 'en' ? "You completed 2 trial questions!" : (locale === 'ru' ? "Вы прошли 2 пробных вопроса!" : "Ви успішно пройшли 2 пробних питання!")}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                                        {locale === 'en'
                                            ? "To unlock the full 5+ question technical mock interview, complete score breakdown, and submission to platform mentor, upgrade to PRO."
                                            : (locale === 'ru'
                                                ? "Чтобы разблокировать полную симуляцию на 5+ вопросов, детальный отчет и проверку ментором, перейдите на тариф PRO."
                                                : "Щоб розблокувати повну симуляцію співбесіди на 5+ питань, детальний скоринг та передачу звіту ментору курсу — перейдіть на тариф PRO.")}
                                    </p>
                                </div>
                                <Link
                                    href="/pricing"
                                    className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-black text-xs sm:text-sm shadow-xl shadow-amber-500/20 whitespace-nowrap transition-all flex items-center justify-center gap-2 flex-shrink-0"
                                >
                                    <span>{locale === 'en' ? "Unlock Full Interview (PRO)" : (locale === 'ru' ? "Разблокировать PRO" : "Розблокувати повну співбесіду (PRO)")}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        )}
                        {/* Summary Scorecard */}
                        <div className="p-8 sm:p-10 rounded-3xl glass-card-premium border border-white/10 shadow-2xl relative overflow-hidden">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                                <div className="space-y-3">
                                    <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                        Interview Completed
                                    </span>
                                    <h2 className="text-3xl font-black text-white">
                                        {finalReport.readinessLevel}
                                    </h2>
                                    <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
                                        {locale === 'uk' ? finalReport.summaryUk : locale === 'ru' ? finalReport.summaryRu : finalReport.summaryEn}
                                    </p>
                                </div>

                                {/* Score Wheel Badge */}
                                <div className="flex-shrink-0 flex flex-col items-center justify-center w-36 h-36 rounded-3xl bg-blue-600/20 border border-blue-500/30 shadow-xl shadow-blue-500/10">
                                    <span className="text-4xl font-black text-white">{finalReport.totalScore}%</span>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">Total Score</span>
                                </div>
                            </div>
                        </div>

                        {/* Strengths & Improvements */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 rounded-3xl glass-card-premium border border-emerald-500/20 shadow-xl space-y-3">
                                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>{locale === 'en' ? "Demonstrated Strengths" : (locale === 'ru' ? "Сильные стороны кандидата" : "Сильні сторони кандидата")}</span>
                                </h3>
                                <ul className="space-y-2">
                                    {finalReport.strengths.map((s, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-200">
                                            <span className="text-emerald-400 font-bold">•</span>
                                            <span>{s}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="p-6 rounded-3xl glass-card-premium border border-amber-500/20 shadow-xl space-y-3">
                                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4" />
                                    <span>{locale === 'en' ? "Recommended Areas for Practice" : (locale === 'ru' ? "Зоны для улучшения и практики" : "Зони для покращення та практики")}</span>
                                </h3>
                                <ul className="space-y-2">
                                    {finalReport.improvements.map((imp, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-200">
                                            <span className="text-amber-400 font-bold">•</span>
                                            <span>{imp}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Detailed Question by Question Transcript */}
                        {allReviewedQuestions.length > 0 && (
                            <div className="p-6 sm:p-8 rounded-3xl glass-card-premium border border-white/10 shadow-xl space-y-4">
                                <h3 className="text-lg font-bold text-white mb-2">
                                    {locale === 'en' ? "Full Interview Transcript" : (locale === 'ru' ? "Детальный разбор всех ответов" : "Детальний розбір усіх відповідей")}
                                </h3>
                                <div className="space-y-4">
                                    {allReviewedQuestions.map((q, idx) => (
                                        <div key={idx} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-blue-400">
                                                    #{q.order}. {q.category}
                                                </span>
                                                <span className={`text-xs font-black px-2 py-0.5 rounded ${
                                                    (q.score || 0) >= 80 ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
                                                }`}>
                                                    {q.score}/100
                                                </span>
                                            </div>
                                            <p className="text-xs sm:text-sm font-semibold text-white">
                                                {q.questionEn}
                                            </p>
                                            <div className="p-2.5 rounded-xl bg-black/30 border border-white/5 text-xs text-slate-300">
                                                <span className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">Your answer:</span>
                                                {q.studentAnswer || <span className="italic text-slate-500">No answer</span>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                            <button
                                type="button"
                                onClick={() => {
                                    if (isDemoSession || !hasMentorReview) {
                                        setShowUpgradeModal(true)
                                        toast.error(locale === 'en' ? "Mentor review is available in PRO and B2B plans." : (locale === 'ru' ? "Проверка ментором доступна на тарифах PRO и B2B." : "Перевірка ментором доступна у підписці PRO та B2B."))
                                        return
                                    }
                                    setShowReportModal(true)
                                }}
                                className={`px-8 py-3.5 rounded-2xl font-black text-sm transition-all flex items-center gap-2 border shadow-xl ${
                                    hasSentReportToMentor
                                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                        : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-purple-500/30 shadow-purple-600/25 hover:scale-[1.02] active:scale-[0.98]"
                                }`}
                            >
                                <GraduationCap className="w-4 h-4" />
                                <span>
                                    {hasSentReportToMentor
                                        ? (locale === 'en' ? "Report Sent to Mentor ✓" : (locale === 'ru' ? "Отчёт отправлен ментору ✓" : "Звіт надіслано ментору ✓"))
                                        : (isDemoSession
                                            ? (locale === 'en' ? "Send Report to Mentor (PRO)" : (locale === 'ru' ? "Отправить отчёт ментору (PRO)" : "Надіслати звіт ментору (PRO)"))
                                            : (locale === 'en' ? "Send Report to Platform Mentor" : (locale === 'ru' ? "Отправить отчёт ментору курса" : "Надіслати звіт ментору курсу")))}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setViewMode('setup')}
                                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm shadow-xl shadow-blue-600/30 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <RotateCcw className="w-4 h-4" />
                                <span>{locale === 'en' ? "Start Another Technical Interview" : (locale === 'ru' ? "Пройти еще одно собеседование" : "Пройти ще одну співбесіду")}</span>
                            </button>

                            <Link
                                href="/dashboard"
                                className="px-8 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-bold text-sm border border-white/10 transition-all"
                            >
                                {locale === 'en' ? "Return to Dashboard" : (locale === 'ru' ? "Вернуться к обучению" : "Повернутися до навчання")}
                            </Link>
                        </div>

                        {/* Report to Mentor Modal */}
                        {showReportModal && (
                            <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                                <div className="w-full max-w-lg p-6 rounded-3xl glass-card-premium border border-white/10 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
                                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                                        <div className="flex items-center gap-2">
                                            <GraduationCap className="w-5 h-5 text-purple-400" />
                                            <h3 className="text-base font-bold text-white">
                                                {locale === 'en' ? "Send Interview Report to Mentor" : (locale === 'ru' ? "Отправить отчёт о собеседовании ментору" : "Надіслати звіт співбесіди ментору")}
                                            </h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setShowReportModal(false)}
                                            className="p-1 rounded-lg text-slate-400 hover:text-white"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                                        {locale === 'en'
                                            ? "Your total score, readiness level, answered questions, and detailed feedback will be submitted to the mentor for verification and advisory."
                                            : (locale === 'ru' ? "Ментор получит итоговый балл, оценку готовности, ваши ответы и рекомендации." : "Ваш підсумковий бал, рівень готовності, відповіді на всі запитання та рекомендації будуть надіслані ментору для оцінки.")}
                                    </p>

                                    <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1 text-xs">
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400 font-semibold">{selectedLevel.toUpperCase()} QA Automation</span>
                                            <span className="text-emerald-400 font-mono font-black text-sm">{finalReport.totalScore}%</span>
                                        </div>
                                        <p className="text-slate-300 font-medium text-[11px] truncate">{finalReport.readinessLevel}</p>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-300 block">
                                            {locale === 'en' ? "Message for mentor (optional):" : (locale === 'ru' ? "Комментарий для ментора (необязательно):" : "Коментар для ментора (необов'язково):")}
                                        </label>
                                        <textarea
                                            value={mentorNotes}
                                            onChange={e => setMentorNotes(e.target.value)}
                                            rows={3}
                                            placeholder={locale === 'en' ? "e.g. Please advise on how to improve my system architecture answers..." : (locale === 'ru' ? "Например, подскажите, какие темы повторить перед собеседованием." : "напр., Підкажіть, на які теми звернути більше уваги перед реальними співбесідами...")}
                                            className="w-full p-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-purple-500 resize-none font-sans"
                                        />
                                    </div>

                                    <div className="pt-2 flex justify-end gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => setShowReportModal(false)}
                                            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
                                        >
                                            {locale === 'en' ? "Cancel" : (locale === 'ru' ? "Отмена" : "Скасувати")}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={isSendingReportToMentor}
                                            onClick={sendReportToMentor}
                                            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition-all disabled:opacity-50 flex items-center gap-1.5"
                                        >
                                            <Send className="w-3.5 h-3.5" />
                                            <span>{isSendingReportToMentor ? (locale === 'en' ? "Sending..." : (locale === 'ru' ? "Отправляется…" : "Надсилання...")) : (locale === 'en' ? "Send Report" : (locale === 'ru' ? "Отправить отчёт" : "Надіслати звіт"))}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Paywall Upgrade Modal */}
            {showUpgradeModal && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-amber-500/30 p-6 sm:p-8 shadow-2xl shadow-amber-500/10 space-y-6">
                        <button
                            type="button"
                            onClick={() => setShowUpgradeModal(false)}
                            className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
                            <Briefcase className="w-6 h-6 text-white" />
                        </div>

                        <div className="space-y-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-black uppercase tracking-wider">
                                {locale === 'en' ? "PRO & Team Feature" : (locale === 'ru' ? "Тариф PRO / B2B" : "Тариф PRO / B2B")}
                            </span>
                            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                                {locale === 'en' ? "Unlock Technical Interview Simulator" : (locale === 'ru' ? "Разблокируйте Техническое собеседование" : "Розблокуйте Технічну співбесіду")}
                            </h3>
                            <p className="text-sm text-slate-300 leading-relaxed">
                                {locale === 'en'
                                    ? "Full mock interview simulation with Lead Architect, voice answering, live coding challenges, and personal readiness reports are available in PRO and Team plans."
                                    : (locale === 'ru'
                                        ? "Симуляция реального собеседования с Lead-архитектором, голосовые ответы, лайв-кодинг и персональные отчеты готовности доступны в тарифах PRO и Team."
                                        : "Симуляція реальної співбесіди з лід-архітектором Playwright, голосові відповіді, перевірка лайв-кодингу та персональний звіт готовності доступні у тарифах PRO та B2B (Team).")}
                            </p>
                        </div>

                        <div className="pt-2 flex flex-col sm:flex-row gap-3">
                            <Link
                                href="/pricing"
                                className="flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-black text-sm shadow-xl shadow-amber-500/20 text-center transition-all flex items-center justify-center gap-2"
                            >
                                <span>{locale === 'en' ? "View Pricing Plans" : (locale === 'ru' ? "Посмотреть тарифы" : "Переглянути тарифи")}</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                href="/activate"
                                className="py-3.5 px-5 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-bold text-sm text-center border border-white/10 transition-colors"
                            >
                                {locale === 'en' ? "Activate Code" : (locale === 'ru' ? "Активировать код" : "Активувати код")}
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
