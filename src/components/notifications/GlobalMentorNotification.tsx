"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight, CircleCheck, MessageCircle, PencilLine, X } from "lucide-react"
import { Link, usePathname } from "@/i18n/routing"
import { useLocale, useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import useSWR from "swr"
import { readMentorReviews, reviewKey, submissionKey, mentorReviewOpened, type CabinetSubmission } from "@/components/cabinet/CabinetNextAction"

type ReviewNotification = Pick<CabinetSubmission, "id" | "source" | "taskTitle" | "taskTitleRu" | "taskTitleEn" | "status" | "reviewedAt">

const notificationStyles = {
    reviewed: {
        icon: CircleCheck,
        accent: "bg-emerald-500",
        iconStyle: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
    rejected: {
        icon: PencilLine,
        accent: "bg-amber-500",
        iconStyle: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    answer: {
        icon: MessageCircle,
        accent: "bg-sky-500",
        iconStyle: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    },
}

async function fetchNotifications(url: string) {
    const response = await fetch(url)
    if (!response.ok) throw new Error("Failed to load mentor notifications")
    return response.json()
}

export default function GlobalMentorNotification({ userId }: { userId: string }) {
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const locale = useLocale()
    const t = useTranslations("Cabinet.nextAction")
    const [read, setRead] = useState<string[] | null>(null)
    const [dismissed, setDismissed] = useState<string[]>([])
    const onQuestions = pathname === "/cabinet" && searchParams.get("tab") === "questions"
    const { data, mutate: refreshNotifications } = useSWR<{ reviews: ReviewNotification[]; questionIds: number[] }>(
        ["/api/user/submissions?notifications=summary", userId], ([url]) => fetchNotifications(url), {
        refreshInterval: 60000,
        revalidateOnFocus: true,
    })

    useEffect(() => {
        const sync = () => setRead(readMentorReviews(userId))
        sync()
        window.addEventListener("storage", sync)
        window.addEventListener(mentorReviewOpened, sync)
        return () => {
            window.removeEventListener("storage", sync)
            window.removeEventListener(mentorReviewOpened, sync)
        }
    }, [userId])
    useEffect(() => {
        const refresh = () => { void refreshNotifications() }
        window.addEventListener("mentor-answers-opened", refresh)
        return () => window.removeEventListener("mentor-answers-opened", refresh)
    }, [refreshNotifications])

    const unread = (data?.reviews ?? []).filter(review => read !== null
        && !read.includes(reviewKey(review)) && !dismissed.includes(reviewKey(review)))
    const review = unread[0]
    const questionKeys = onQuestions ? [] : (data?.questionIds ?? []).map(id => `question-${id}`).filter(key => !dismissed.includes(key))
    if (!review && questionKeys.length === 0) return null

    const title = review && ((locale === "ru" ? review.taskTitleRu : locale === "en" ? review.taskTitleEn : null) || review.taskTitle)
    const { icon: Icon, accent, iconStyle } = notificationStyles[review?.status === "rejected" ? "rejected" : review ? "reviewed" : "answer"]
    const heading = !review
        ? t("newAnswers", { count: questionKeys.length })
        : unread.length > 1
            ? t("newReviews", { count: unread.length })
            : t(review.status === "rejected" ? "revision" : "approved")

    return (
        <aside aria-labelledby="mentor-notification-title" className="fixed inset-x-3 bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.75rem))] z-[100] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-[0_16px_48px_-12px_rgba(0,0,0,0.4)] sm:left-auto sm:right-6 sm:w-96">
            <div aria-hidden="true" className={`h-1 ${accent}`} />
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 px-3 pb-3 pt-4 sm:px-4">
                <div className={`grid size-10 place-items-center rounded-xl ${iconStyle}`}>
                    <Icon aria-hidden="true" className="size-5" />
                </div>
                <div role="status" className="min-w-0 self-center">
                    <p id="mentor-notification-title" className="break-words text-sm font-bold leading-snug">{heading}</p>
                    {title && <p className="mt-1 line-clamp-2 break-words text-sm leading-snug text-muted-foreground">{title}</p>}
                </div>
                <button type="button" aria-label={t("closeNotification")} className="grid size-11 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    onClick={() => setDismissed(previous => [...previous, ...(review ? unread.map(reviewKey) : questionKeys)])}>
                    <X aria-hidden="true" className="size-4" />
                </button>
            </div>
            <div className="px-3 pb-3 sm:px-4 sm:pb-4">
                <Link href={review ? `/cabinet?tab=overview&review=${encodeURIComponent(submissionKey(review))}` : "/cabinet?tab=questions"}
                    className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl bg-blue-700 px-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    {t(review ? "openReview" : "openAnswers")}
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
            </div>
        </aside>
    )
}
