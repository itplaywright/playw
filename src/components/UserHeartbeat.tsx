"use client"

import { useEffect } from "react"

const HEARTBEAT_INTERVAL_MS = 180_000

export function UserHeartbeat() {
    useEffect(() => {
        const sendHeartbeat = () => {
            if (document.visibilityState === "visible") {
                fetch("/api/user/heartbeat", { method: "POST" }).catch(() => {})
            }
        }

        sendHeartbeat()
        const interval = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS)
        document.addEventListener("visibilitychange", sendHeartbeat)

        return () => {
            clearInterval(interval)
            document.removeEventListener("visibilitychange", sendHeartbeat)
        }
    }, [])

    return null
}
