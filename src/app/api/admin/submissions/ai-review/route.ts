import { auth } from "@/lib/auth"
import { db } from "@/db"
import { tasks, projectTasks } from "@/db/schema"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
    try {
        const session = await auth()
        if (!session?.user || (session.user as any).role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { taskId, code, taskTitle, isProject, isInterview, language, studentName } = await req.json()

        if (!code) {
            return NextResponse.json({ error: "Missing code to review" }, { status: 400 })
        }

        let taskDescription = ""
        const numericTaskId = Number(taskId)

        if (!isNaN(numericTaskId) && numericTaskId > 0) {
            if (isProject) {
                const projTask = await db.query.projectTasks.findFirst({
                    where: eq(projectTasks.id, numericTaskId),
                    columns: { description: true }
                })
                taskDescription = projTask?.description || ""
            } else if (!isInterview) {
                const task = await db.query.tasks.findFirst({
                    where: eq(tasks.id, numericTaskId),
                    columns: { description: true }
                })
                taskDescription = task?.description || ""
            }
        }

        const sampleText = `${taskTitle || ""}\n${String(code)}`
        const hasUkChars = /[іїєґІЇЄҐ]/.test(sampleText)
        const hasRuChars = /[ыэёъЫЭЁЪ]/.test(sampleText)
        const hasCyrillic = /[а-яА-ЯёЁіїєґІЇЄҐ]/.test(sampleText)

        const detectedLang = hasUkChars
            ? "uk"
            : hasRuChars
            ? "ru"
            : !hasCyrillic
            ? "en"
            : (language || "uk")

        const langMap: Record<string, string> = {
            uk: "Ukrainian (українською мовою)",
            ru: "Russian (на русском языке)",
            en: "English"
        }
        const targetLang = (language && langMap[language]) ? language : detectedLang
        const targetLangLabel = langMap[targetLang] || langMap.uk

        const kindLabel = isInterview
            ? "Mock Interview / Live Coding answer"
            : isProject
            ? "Jira Project Pull Request / Task"
            : "Practice Coding Task"

        const systemPrompt = `You are a Senior QA Automation Mentor assisting a human mentor in reviewing a student's submission.
Your job is to analyze the student's code/answer and draft a constructive, clear Markdown reply directly for the student, which the human mentor will review and edit before sending.

CRITICAL LANGUAGE RULE:
- Write your entire feedback strictly in ${targetLangLabel}.

STRICT RULES:
1. First line MUST be strictly one of:
   VERDICT: APPROVE
   or
   VERDICT: CHANGES
   (Use APPROVE if the solution meets the core requirements and has no critical bugs; use CHANGES if there are syntax errors, missing requirements, or bad practices that must be fixed).
2. Do NOT use emojis anywhere in the response.
3. Write naturally, warmly, and concisely like a real human mentor messaging a student in Slack/Telegram — avoid robotic template headings like "What was done well:" or "What needs improvement:".${studentName ? ` Greet the student naturally by their name (${studentName}).` : ""}
4. Give direct, conversational feedback in 2–4 short paragraphs or a couple of natural bullet points only if listing specific fixes. If everything is great, praise what's clean in their code and tell them they can move on.
5. Keep it brief, human, and actionable (under 120 words).

Context:
- Type: ${kindLabel}
${studentName ? `- Student Name: ${studentName}\n` : ""}- Title: ${taskTitle || "Unknown"}
${taskDescription ? `- Requirements / Description:\n${taskDescription.slice(0, 1400)}` : ""}`

        const userPrompt = `Student submission:\n\`\`\`\n${String(code).slice(0, 6000)}\n\`\`\`\n\nAnalyze this submission and write the verdict line + draft feedback for the student.`
        const fullPrompt = `${systemPrompt}\n\n${userPrompt}`

        const apiKeys = [
            process.env.GEMINI_API_KEY,
            process.env.GEMINI_API_KEY_2,
            process.env.GEMINI_API_KEY_3
        ].map(k => k?.trim()).filter(Boolean) as string[]

        if (apiKeys.length === 0) {
            return NextResponse.json({ error: "Gemini API keys not configured" }, { status: 500 })
        }

        let lastError = ""
        const shuffledKeys = [...apiKeys].sort(() => Math.random() - 0.5)

        for (const apiKey of shuffledKeys) {
            try {
                const modelsRes = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`)
                const modelsData = await modelsRes.json()

                if (modelsData.error) {
                    lastError = modelsData.error.message
                    continue
                }

                const modelsArr = (modelsData.models || [])
                    .filter((m: any) => m.supportedGenerationMethods?.includes("generateContent"))
                    .map((m: any) => m.name)

                const preferred = [
                    "models/gemini-2.0-flash",
                    "models/gemini-1.5-flash",
                    "models/gemini-1.5-flash-latest",
                    "models/gemini-1.5-pro",
                ].filter(m => modelsArr.includes(m))

                for (const other of modelsArr) {
                    if (!preferred.includes(other)) preferred.push(other)
                }

                if (preferred.length === 0) continue

                for (const model of preferred) {
                    try {
                        const res = await fetch(
                            `https://generativelanguage.googleapis.com/v1/${model}:generateContent?key=${apiKey}`,
                            {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ contents: [{ parts: [{ text: fullPrompt }] }] }),
                                signal: AbortSignal.timeout(30000)
                            }
                        )
                        const data = await res.json()
                        const rawText: string | undefined = data.candidates?.[0]?.content?.parts?.[0]?.text

                        if (rawText) {
                            const lines = rawText.trim().split("\n")
                            const firstLine = (lines[0] || "").trim().toUpperCase()
                            const verdict: "approve" | "changes" = firstLine.includes("APPROVE") ? "approve" : "changes"
                            const draft = firstLine.startsWith("VERDICT:")
                                ? lines.slice(1).join("\n").trim()
                                : rawText.trim()

                            return NextResponse.json({ verdict, draft })
                        }

                        if (res.status === 429) {
                            lastError = `Rate limit on ${model}: ${data.error?.message || ""}`
                            continue
                        }

                        lastError = data.error?.message || "Empty response from AI"
                    } catch (err: any) {
                        lastError = err.message
                    }
                }
            } catch (err: any) {
                lastError = err.message
            }
        }

        return NextResponse.json({ error: lastError || "All AI models unavailable" }, { status: 500 })
    } catch (err: any) {
        return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 })
    }
}
