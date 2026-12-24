"use client"

export const dynamic = "force-dynamic"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import { MessageCircle, Clock, CheckCircle, Send, Sparkles } from "lucide-react"

export default function AdminQuestionsPage() {
    const [questions, setQuestions] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [answers, setAnswers] = useState<Record<number, string>>({})
    const [isSubmitting, setIsSubmitting] = useState<Record<number, boolean>>({})
    const [isDrafting, setIsDrafting] = useState<Record<number, boolean>>({})

    const prepareDraft = async (id: number) => {
        setIsDrafting(prev => ({ ...prev, [id]: true }))
        try {
            const res = await fetch(`/api/admin/questions/${id}/ai-draft`, { method: "POST" })
            if (!res.ok) throw new Error("Draft request failed")
            const { answer } = await res.json()
            setAnswers(prev => ({ ...prev, [id]: prev[id]?.trim() ? prev[id] : answer }))
        } catch {
            toast.error("Не вдалося підготувати чернетку. Спробуйте ще раз.")
        } finally {
            setIsDrafting(prev => ({ ...prev, [id]: false }))
        }
    }

    useEffect(() => {
        fetchQuestions()
    }, [])

    const fetchQuestions = async () => {
        setIsLoading(true)
        try {
            const res = await fetch("/api/admin/questions")
            const data = await res.json()
            setQuestions(Array.isArray(data) ? data : [])
        } catch (error) {
            toast.error("Не вдалося завантажити питання")
        } finally {
            setIsLoading(false)
        }
    }

    const handleAnswer = async (id: number) => {
        const answer = answers[id]
        if (!answer?.trim()) {
            toast.error("Введіть відповідь")
            return
        }

        setIsSubmitting(prev => ({ ...prev, [id]: true }))
        try {
            const res = await fetch(`/api/admin/questions/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ answer }),
            })
            if (res.ok) {
                toast.success("Відповідь надіслана!")
                fetchQuestions()
                setAnswers(prev => ({ ...prev, [id]: "" }))
            } else {
                toast.error("Помилка при відправці")
            }
        } catch (err) {
            toast.error("Помилка мережі")
        } finally {
            setIsSubmitting(prev => ({ ...prev, [id]: false }))
        }
    }

    if (isLoading) return <div className="p-8 text-center text-gray-500">Завантаження...</div>

    return (
        <div className="max-w-5xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Питання студентів</h1>
                <p className="text-gray-500">Відповідайте на питання для покращення навчання.</p>
            </div>

            <div className="space-y-6">
                {questions.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-gray-100">
                        <MessageCircle className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">Питань поки немає</h3>
                        <p className="text-gray-500 mt-1">Ми повідомимо вас, коли студенти щось запитають.</p>
                    </div>
                ) : (
                    questions.map((q) => (
                        <div key={q.id} className={`bg-white rounded-2xl border transition-all overflow-hidden ${q.status === "pending" ? "border-blue-100 shadow-sm" : "border-gray-100 opacity-80"}`}>
                            <div className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold uppercase">
                                            {q.user?.email?.[0] || "U"}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{q.user?.email}</p>
                                            <div className="flex items-center text-xs text-gray-400 space-x-3">
                                                <span className="flex items-center">
                                                    <Clock className="w-3 h-3 mr-1" />
                                                    {new Date(q.createdAt).toLocaleString()}
                                                </span>
                                                <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-500 font-medium">
                                                    Завдання: {q.task?.title || q.taskId}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${q.status === "pending" ? "bg-amber-100 text-amber-600" : "bg-green-100 text-green-600"
                                        }`}>
                                        {q.status === "pending" ? "Очікує" : "Дано відповідь"}
                                    </div>
                                </div>

                                <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100">
                                    <p className="text-gray-700 leading-relaxed font-medium">
                                        "{q.content}"
                                    </p>
                                </div>

                                {q.codeSnapshot && (
                                    <details className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900">
                                        <summary className="cursor-pointer font-bold">Код студента на момент запитання</summary>
                                        <pre className="mt-3 max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-sm text-slate-100">
                                            <code>{q.codeSnapshot}</code>
                                        </pre>
                                    </details>
                                )}

                                {q.status === "answered" ? (
                                    <div className="pt-4 border-t border-gray-50">
                                        <div className="flex items-start space-x-3 text-sm">
                                            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                                            <div>
                                                <p className="text-gray-500 mb-1">Ваша відповідь ({new Date(q.answeredAt).toLocaleDateString()}):</p>
                                                <p className="text-gray-900 font-medium italic">"{q.answer}"</p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col space-y-3">
                                        <button
                                            type="button"
                                            onClick={() => prepareDraft(q.id)}
                                            disabled={isDrafting[q.id] || isSubmitting[q.id] || Boolean(answers[q.id]?.trim())}
                                            className="inline-flex min-h-10 items-center gap-2 self-start rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-bold text-violet-800 hover:bg-violet-100 disabled:opacity-50"
                                        >
                                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                                            {isDrafting[q.id] ? "Готуємо чернетку…" : "Підготувати відповідь з AI"}
                                        </button>
                                        <textarea
                                            placeholder="Введіть вашу відповідь..."
                                            className="w-full p-4 rounded-xl border border-gray-200 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-base font-medium text-gray-900 bg-gray-50/30 min-h-[120px] resize-none shadow-inner"
                                            value={answers[q.id] || ""}
                                            readOnly={isDrafting[q.id]}
                                            onChange={(e) => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                                        />
                                        <button
                                            onClick={() => handleAnswer(q.id)}
                                            disabled={isSubmitting[q.id] || isDrafting[q.id]}
                                            className={`flex items-center justify-center space-x-2 py-3 rounded-xl font-bold text-white transition-all ${isSubmitting[q.id] ? "bg-blue-300 cursor-wait" : "bg-blue-600 hover:bg-blue-700 active:scale-[0.99]"
                                                }`}
                                        >
                                            <Send className="w-4 h-4" />
                                            <span>{isSubmitting[q.id] ? "Надсилаємо..." : "Надіслати відповідь"}</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
