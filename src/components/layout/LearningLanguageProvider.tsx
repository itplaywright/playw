"use client"

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { markLearningStarted } from "@/app/[locale]/tasks/actions"
import { useLocale } from "next-intl"

const LearningLanguageContext = createContext({
    locked: false,
    markStarted: (_taskId: number) => {},
})

export function LearningLanguageProvider({ initiallyLocked, children }: { initiallyLocked: boolean, children: ReactNode }) {
    const [started, setStarted] = useState(false)
    const locale = useLocale()
    const markStarted = useCallback((taskId: number) => {
        setStarted(true)
        void markLearningStarted(taskId, locale).then(saved => {
            if (!saved) setStarted(false)
            else window.dispatchEvent(new Event("learning-progress"))
        }).catch(error => {
            setStarted(false)
            console.error("Could not record first course task:", error)
        })
    }, [locale])

    return (
        <LearningLanguageContext.Provider value={{ locked: initiallyLocked || started, markStarted }}>
            {children}
        </LearningLanguageContext.Provider>
    )
}

export function useLearningLanguage() {
    return useContext(LearningLanguageContext)
}

export function FirstTaskOpened({ taskId }: { taskId: number }) {
    const { markStarted } = useLearningLanguage()
    useEffect(() => {
        markStarted(taskId)
    }, [taskId, markStarted])
    return null
}
