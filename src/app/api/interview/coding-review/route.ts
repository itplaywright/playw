import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { evaluateCodingChallenge } from "@/lib/interviewAI"
import { CSHARP_CODING_CHALLENGES } from "@/lib/csharpCodingChallenges"
import { PYTHON_CODING_CHALLENGES } from "@/lib/pythonCodingChallenges"
import { getUserPermissions } from "@/lib/permissions"

export async function POST(req: Request) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const permissions = await getUserPermissions(session.user.id, (session.user as any).role)
        if (!permissions.hasInterviewAccess) {
            return NextResponse.json(
                { error: "Access Denied: Live Coding Challenge requires PRO or VIP subscription", upgradeRequired: true },
                { status: 403 }
            )
        }

        const body = await req.json()
        const { challengeId, challengeTitle, challengeGoal, initialBuggyCode, studentCode } = body
        const csharpChallenge = CSHARP_CODING_CHALLENGES.find(item => item.id === challengeId)
        const pythonChallenge = PYTHON_CODING_CHALLENGES.find(item => item.id === challengeId)

        const knownChallenge = csharpChallenge ?? pythonChallenge

        if ((!knownChallenge && !challengeTitle) || typeof studentCode !== "string" || !studentCode.trim() || Buffer.byteLength(studentCode) > 64 * 1024) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
        }

        const evaluation = await evaluateCodingChallenge(
            knownChallenge?.titleEn ?? challengeTitle,
            knownChallenge?.goalEn ?? (challengeGoal || ""),
            knownChallenge?.starterCode ?? (initialBuggyCode || ""),
            studentCode,
            csharpChallenge ? "csharp" : pythonChallenge ? "python" : "typescript"
        )

        return NextResponse.json({ evaluation })
    } catch (error: any) {
        console.error("Coding challenge review API error:", error)
        return NextResponse.json({ error: error.message || "Evaluation failed" }, { status: 500 })
    }
}
