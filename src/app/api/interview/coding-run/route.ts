import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getUserPermissions } from "@/lib/permissions"
import { getPythonCodingChecks } from "@/lib/pythonCodingChecks"
import { getCSharpCodingChecks } from "@/lib/csharpCodingChecks"
import { runCSharpTask } from "@/lib/csharp-runner"
import { runPythonTask } from "@/lib/python-runner"

export const maxDuration = 60

export async function POST(req: Request) {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const permissions = await getUserPermissions(session.user.id, (session.user as any).role)
    if (permissions.isDemo || !permissions.hasInterviewAccess) return NextResponse.json({ error: "Interview access required" }, { status: 403 })

    const body = await req.json().catch(() => null)
    const challengeId = typeof body?.challengeId === "string" ? body.challengeId : ""
    const csharpChecks = getCSharpCodingChecks(challengeId)
    const checks = csharpChecks ?? getPythonCodingChecks(challengeId)
    if (!checks || typeof body?.code !== "string" || !body.code.trim() || Buffer.byteLength(body.code) > 64 * 1024) {
        return NextResponse.json({ error: "Invalid challenge or code" }, { status: 400 })
    }
    const result = await (csharpChecks ? runCSharpTask(body.code, checks) : runPythonTask(body.code, checks))
    return NextResponse.json(result, { status: result.outcome === "unavailable" ? 503 : 200 })
}
