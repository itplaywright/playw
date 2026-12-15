"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight, MessageCircle } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"

export interface CabinetSubmission {
    id: number | string
    taskId: number | string | null
    source: "course" | "project" | "interview"
    boardId?: number | null
    taskTitle: string
    taskTitleRu?: string | null
    taskTitleEn?: string | null
    status: "pending" | "reviewed" | "rejected"
    createdAt: string
    reviewedAt?: string | null
    mentorFeedback?: string | null
    code: string
}

export interface CabinetNextLesson {
    id: number
    title: string
}

export const submissionKey = (submission: Pick<CabinetSubmission, "source" | "id">) => `${submission.source}-${submission.id}`
export const reviewKey = (submission: Pick<CabinetSubmission, "source" | "id" | "reviewedAt" | "status">) => `${submissionKey(submission)}-${submission.reviewedAt ?? submission.status}`

export const mentorReviewOpened = "mentor-review-opened"

export function readMentorReviews(userId: string): string[] {
    try {
        const stored: unknown = JSON.parse(localStorage.getItem(`cabinet-read-reviews:${userId}`) || "[]")
        return Array.isArray(stored) ? stored.filter((key): key is string => typeof key === "string") : []
    } catch {
        return []
    }
}

export default function CabinetNextAction({
    userId, submissions, nextLesson, showOverview, requestedReview, unreadQuestionIds, onShowQuestions, onShowSubmissions,
}: {
    userId: string
    submissions: CabinetSubmission[]
    nextLesson: CabinetNextLesson | null
    showOverview: boolean
    unreadQuestionIds: number[]
    requestedReview: string | null
    onShowQuestions: () => void
    onShowSubmissions: () => void
}) {
    const t = useTranslations("Cabinet.nextAction")
    const locale = useLocale()
    const storageKey = `cabinet-read-reviews:${userId}`
    const [read, setRead] = useState<string[] | null>(null)
    const [selected, setSelected] = useState<CabinetSubmission | null>(null)
    const openedLink = useRef<string | null>(null)

    useEffect(() => {
        setRead(readMentorReviews(userId))
    }, [userId])

    const reviews = submissions.filter(s => s.status === "reviewed" || s.status === "rejected")
        .sort((a, b) => Date.parse(b.reviewedAt ?? b.createdAt) - Date.parse(a.reviewedAt ?? a.createdAt))
    const unread = read === null ? [] : reviews.filter(s => !read.includes(reviewKey(s)))
    const latest = [...new Map([...submissions].reverse().map(s => [`${s.source}-${s.taskId ?? s.id}`, s])).values()].reverse()
    const revision = latest.find(s => s.status === "rejected")
    const pending = latest.find(s => s.status === "pending")
    const recommendation = revision ?? unread[0]
    const revisionHref = selected?.status !== "rejected" ? null : selected.source === "interview"
        ? "/interview"
        : selected.source === "project"
            ? (selected.boardId ? `/projects/${selected.boardId}` : "/projects")
            : `/tasks/${selected.taskId}?tab=mentor&from=cabinet`

    useEffect(() => {
        if (read === null) return
        try {
            localStorage.setItem(storageKey, JSON.stringify(read))
            window.dispatchEvent(new Event(mentorReviewOpened))
        } catch {
            // The current cabinet session still remembers the opened review.
        }
    }, [read, storageKey])

    function showReview(submission: CabinetSubmission) {
        setSelected(submission)
        setRead(previous => [...new Set([...(previous ?? []), reviewKey(submission)])])
    }

    const linkedReview = requestedReview ? reviews.find(review => submissionKey(review) === requestedReview) : undefined
    useEffect(() => {
        if (!requestedReview) openedLink.current = null
        if (!requestedReview || !linkedReview || read === null || openedLink.current === requestedReview) return
        openedLink.current = requestedReview
        showReview(linkedReview)
        // Open the linked review once its submission arrives.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [linkedReview, requestedReview, read !== null])
    useEffect(() => {
        if (selected && showOverview) document.getElementById("cabinet-next-action")?.scrollIntoView({ block: "nearest" })
    }, [selected, showOverview])

    const title = (s: CabinetSubmission) => (locale === "ru" ? s.taskTitleRu : locale === "en" ? s.taskTitleEn : null) || s.taskTitle
    const status = (s: CabinetSubmission) => t(s.status === "rejected" ? "revision" : "approved")
    const reviewButton = "inline-flex min-h-11 items-center rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"

    return (
        showOverview && <section id="cabinet-next-action" aria-labelledby="cabinet-next-heading" className="mb-8 min-w-0 scroll-mt-24 space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="cabinet-next-heading" className="flex items-center gap-2 text-lg font-bold">
                    <MessageCircle aria-hidden="true" className="size-5 text-blue-500" />{t("title")}
                </h2>
                {unread.length > 0 && <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">{t("newReviews", { count: unread.length })}</span>}
            </div>
            {unreadQuestionIds.length > 0 && (
                <button type="button" onClick={onShowQuestions} className="block min-h-11 text-left text-sm underline">
                    {t("newAnswers", { count: unreadQuestionIds.length })}
                </button>
            )}

            {recommendation && (
                <div className="space-y-2">
                    <p className="text-sm font-semibold">{status(recommendation)}</p>
                    <p className="break-words text-sm text-muted-foreground">{title(recommendation)}</p>
                    {recommendation.mentorFeedback && selected !== recommendation && (
                        <p className="line-clamp-2 break-words text-sm text-muted-foreground">{recommendation.mentorFeedback}</p>
                    )}
                    {selected !== recommendation && <button type="button" className={reviewButton} onClick={() => showReview(recommendation)}>{t("openReview")}</button>}
                </div>
            )}

            {selected && (
                <div className="space-y-3 rounded-xl border border-border bg-secondary/30 p-4" aria-live="polite">
                    <p className="break-words text-sm font-semibold">{title(selected)}</p>
                    <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{selected.mentorFeedback || status(selected)}</p>
                    {revisionHref && (
                        <Link href={revisionHref} className={reviewButton}>{t("editLesson")}</Link>
                    )}
                    <button type="button" onClick={() => setSelected(null)} className="ml-2 min-h-11 px-2 text-sm underline">{t("closeReview")}</button>
                </div>
            )}
            {unread.filter(s => s !== recommendation).slice(0, 3).map(s => (
                <button type="button" key={reviewKey(s)} className="block min-h-11 text-left text-sm underline" onClick={() => showReview(s)}>
                    {t("unreadReview", { title: title(s) })}
                </button>
            ))}

            {!revision && (
                <div className="space-y-2">
                    {pending && <p className="break-words text-sm text-muted-foreground">{t("waiting", { title: title(pending) })}</p>}
                    {nextLesson && <p className="break-words text-sm font-semibold">{nextLesson.title}</p>}
                    <Link href={nextLesson ? `/tasks/${nextLesson.id}?from=cabinet-overview` : pending ? "/theory" : "/dashboard"} className={`${reviewButton} gap-2`}>
                        {t(nextLesson ? "continue" : pending ? "theory" : "dashboard")}
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                </div>
            )}
            {submissions.length > 0 && <button type="button" onClick={onShowSubmissions} className="block min-h-11 text-left text-sm text-muted-foreground underline">{t("allReviews")}</button>}
        </section>
    )
}
