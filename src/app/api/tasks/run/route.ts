import { NextResponse } from "next/server"
import ts from "typescript"
import { auth } from "@/lib/auth"
import { MAX_CODE_BYTES, runIsolatedTypescript } from "@/lib/typescript-runner"
import { db } from "@/db"
import { results, tasks, tracks, users } from "@/db/schema"
import { eq } from "drizzle-orm"
import { canAccessLesson, getUserPermissions } from "@/lib/permissions"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"
import { routing } from "@/i18n/routing"

import { getCourseLanguage } from "@/lib/course-language"
import { runCSharpTask } from "@/lib/csharp-runner"
import { DEMO_FINAL_NUMBER } from "@/lib/demo-final"
import { runTypescriptDemo } from "@/lib/typescript-demo-runner"
import { runPythonTask } from "@/lib/python-runner"
import { getTaskRequirements } from "@/lib/task-requirements"
import { getHoverLesson, HOVER_LESSON_ID } from "@/lib/hover-lesson"
import { isUnchangedTaskStarter } from "@/lib/task-draft"
import { getTypeScriptStarterVariants } from "@/lib/typescript-starter"

export const maxDuration = 60

export async function POST(req: Request) {
    const session = await auth()
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const json = await req.json().catch(() => null)
    const requestedLocale = json?.locale
    const locale = hasLocale(routing.locales, requestedLocale) ? requestedLocale : routing.defaultLocale
    const t = await getTranslations({ locale, namespace: "TaskRunner" })

    try {
        const taskId = json?.taskId
        const code = json?.code
        if (!Number.isSafeInteger(taskId) || taskId <= 0 || typeof code !== "string" || !code.trim()) {
            return NextResponse.json({ error: t("invalidRequest") }, { status: 400 })
        }
        if (Buffer.byteLength(code) > MAX_CODE_BYTES) {
            return NextResponse.json({ error: t("invalidRequest") }, { status: 413 })
        }
        const permissions = await getUserPermissions(session.user.id, ("role" in session.user ? String(session.user.role) : undefined))
        const unavailable = (logs: string) => NextResponse.json({ status: "failed", logs }, { status: 503 })
        const [foundTask] = await db
            .select({
                id: tasks.id,
                numbering: tasks.numbering,
                order: tasks.order,
                title: tasks.title,
                titleRu: tasks.titleRu,
                titleEn: tasks.titleEn,
                description: tasks.description,
                descriptionRu: tasks.descriptionRu,
                descriptionEn: tasks.descriptionEn,
                initialCode: tasks.initialCode,
                initialCodeRu: tasks.initialCodeRu,
                initialCodeEn: tasks.initialCodeEn,
                type: tasks.type,
                isActive: tasks.isActive,
                expectedResult: tasks.expectedResult,
                trackId: tasks.trackId,
                track: {
                    id: tracks.id,
                    order: tracks.order,
                    isActive: tracks.isActive,
                    courseLanguage: tracks.courseLanguage,
                    title: tracks.title
                }
            })
            .from(tasks)
            .leftJoin(tracks, eq(tasks.trackId, tracks.id))
            .where(eq(tasks.id, Number(taskId)))
            .limit(1)

        if (!foundTask) return NextResponse.json({ error: t("taskUnavailable") }, { status: 404 })
        const user = await db.query.users.findFirst({
            where: eq(users.id, session.user.id),
            columns: { programmingLanguage: true, isBlocked: true },
        })
        if (!user || user.isBlocked || foundTask.type !== "code") {
            return NextResponse.json({ error: t("taskUnavailable") }, { status: 403 })
        }
        if (!permissions.isAdmin && (!foundTask.isActive || (foundTask.track && !foundTask.track.isActive)
            || (foundTask.track?.courseLanguage ?? "typescript") !== getCourseLanguage(user?.programmingLanguage))) {
            return NextResponse.json({ error: t("taskUnavailable") }, { status: 404 })
        }
        const localizedTitle = locale === "ru" ? foundTask.titleRu : locale === "en" ? foundTask.titleEn : foundTask.title
        const taskRecord = {
            ...foundTask,
            title: localizedTitle || foundTask.title || t("defaultTitle"),
            description: (locale === "ru" ? foundTask.descriptionRu : locale === "en" ? foundTask.descriptionEn : null) || foundTask.description,
            initialCode: (locale === "ru" ? foundTask.initialCodeRu : locale === "en" ? foundTask.initialCodeEn : null) || foundTask.initialCode,
        }

        if (taskRecord.id === HOVER_LESSON_ID) Object.assign(taskRecord, getHoverLesson(locale))

        if (!await canAccessLesson(permissions, foundTask.track?.order ?? null, foundTask.order, foundTask.id)) {
            return NextResponse.json({
                error: t("accessDenied"),
                upgradeRequired: true
            }, { status: 403 })
        }

        let status: "passed" | "failed" = "failed"
        let logs = ""
        let details: string | undefined

        if (taskRecord?.track?.courseLanguage === "typescript" && taskRecord.track.order === 1 && taskRecord.numbering === DEMO_FINAL_NUMBER) {
            const result = await runTypescriptDemo(code, taskRecord.expectedResult)
            if (result.outcome === "unavailable") return unavailable(t("demoUnavailable"))
            const outcome = t(result.outcome === "passed" ? "demoPassed" : "demoFailed")
            logs = [`solution.mts › ${taskRecord.title}`, result.output, outcome].filter(Boolean).join("\n")
            status = result.outcome === "passed" ? "passed" : "failed"
        } else if (taskRecord?.track?.courseLanguage === "csharp") {
            const result = await runCSharpTask(code, taskRecord.expectedResult)
            if (result.outcome === "unavailable") return unavailable(t("csharpUnavailable"))
            const outcome = t(result.outcome === "passed" ? "csharpPassed" : "csharpFailed")
            logs = [`Solution.cs › ${taskRecord.title}`, result.output, outcome].filter(Boolean).join("\n")
            if (result.outcome === "failed" && result.output) {
                const exception = /^Unhandled exception\. System\.NotImplementedException(?=[:\r\n]|$)/m
                const stackStart = result.output.search(exception)
                const solutionFrame = stackStart < 0 ? null : result.output.slice(stackStart).match(
                    /^\s+at Solution\.([\w.]+)\([^\r\n]*\)[^\r\n]*[/\\]Solution\.cs:line (\d+)/m,
                )
                if (solutionFrame) {
                    const [, method, line] = solutionFrame
                    details = result.output
                    logs = [
                        t("csharpMethodNotImplemented", { method, line }),
                        t("csharpImplementMethodHint"),
                        result.output.slice(0, stackStart).trim(),
                    ].filter(Boolean).join("\n\n")
                }
            }
            status = result.outcome === "passed" ? "passed" : "failed"
        } else if (taskRecord?.track?.courseLanguage === "python") {
            const result = await runPythonTask(code, taskRecord.expectedResult)
            if (result.outcome === "unavailable") {
                return NextResponse.json({ status: "failed", logs: t("pythonUnavailable") }, { status: 503 })
            }
            const outcome = t(result.outcome === "passed" ? "pythonPassed" : "pythonFailed")
            logs = [`solution.py › ${taskRecord.title}`, result.output, outcome].filter(Boolean).join("\n")
            status = result.outcome
        } else {
            const browserTask = isBrowserTest(code) || isBrowserTest(taskRecord.initialCode ?? "")
            if (browserTask && process.env.PLAYWRIGHT_SANDBOX_ENABLED === "true") {
                const result = await runIsolatedTypescript(code, "playwright")
                if (result.outcome === "unavailable") return unavailable(t("demoUnavailable"))
                status = result.outcome
                logs = result.output || t(status === "passed" ? "passed" : "failed", { time: 0 })
            } else {
                const report = await validateTask(code, taskRecord, t, browserTask)
                if ("unavailable" in report) return unavailable(t("demoUnavailable"))
                if (browserTask && report.isValid) {
                    return NextResponse.json({ logs: report.logs, status: "checked" })
                }
                logs = report.logs
                status = report.isValid ? "passed" : "failed"
            }
        }

        // Sanitize logs: remove ANSI escape codes
        const sanitizedLogs = logs ? logs.replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '').trim() : "";

        try {
            // Save result to DB
            const payload = {
                userId: session.user.id,
                taskId,
                status: status,
                logs: sanitizedLogs,
            }
            await db.insert(results).values(payload);
        } catch {
            console.error("Task result insert failed")
        }

        return NextResponse.json({ logs: sanitizedLogs, status, details })
    } catch {
        console.error("Task runner request failed")
        return NextResponse.json({ logs: t("executionFailed"), status: "failed" }, { status: 500 })
    }
}

type RunnerTranslations = Awaited<ReturnType<typeof getTranslations<"TaskRunner">>>

function checkKeywordTypos(code: string, t: RunnerTranslations): { isValid: boolean, error?: string } {
    const keywords = ['await', 'expect', 'test', 'async'];
    const lines = code.split('\n');
    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('*')) continue;

        for (const kw of keywords) {
            const typoRegex = new RegExp(`\\b${kw}[a-z]+\\b`, 'gi');
            const match = line.match(typoRegex);
            if (match) {
                const found = match[0].toLowerCase();
                if (found !== kw && !found.startsWith('expect') && !found.startsWith('test')) {
                    return { isValid: false, error: t("keywordTypo", { found, expected: kw }) };
                }
            }
        }
    }
    return { isValid: true };
}

function isBrowserTest(source: string) {
    return source.includes("@playwright/test") || /(?<![\w$.])test\s*\(/.test(source)
}

async function validateTask(code: string, taskRecord: { id: number, title: string, description: string | null, initialCode: string | null }, t: RunnerTranslations, browserTask: boolean) {
    const taskTitle = taskRecord?.title || t("defaultTitle");
    const combinedText = `${taskRecord?.description || ''} ${taskRecord?.initialCode || ''}`;
    const isPureCodeTask = !browserTask
    const compiled = ts.transpileModule(code, {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
        reportDiagnostics: true,
    })
    const syntaxError = compiled.diagnostics?.find(diagnostic => diagnostic.category === ts.DiagnosticCategory.Error);
    if (syntaxError) {
        const error = ts.flattenDiagnosticMessageText(syntaxError.messageText, "\n");
        return { isValid: false, logs: t("executionError", { error }) };
    }

    // 1. Keyword typo check
    const typoCheck = checkKeywordTypos(code, t);
    if (!typoCheck.isValid) {
        const errorLog = [
            t("starting"),
            `[1/1] active.spec.ts › ${taskTitle}`,
            ``,
            `  ✗ ${typoCheck.error}`,
            ``,
            t("failed", { time: 42 })
        ].join('\n');
        return { isValid: false, logs: errorLog };
    }

    // 2. Check if untouched starter code
    if (isUnchangedTaskStarter(code, getTypeScriptStarterVariants([taskRecord?.initialCode]), "typescript")) {
        const errorLog = [
            t("starting"),
            `[1/1] active.spec.ts › ${taskTitle}`,
            ``,
            `  ✗ ${t("unchanged")}`,
            `  💡 ${t("todo")}`,
            ``,
            t("failed", { time: 38 })
        ].join('\n');
        return { isValid: false, logs: errorLog };
    }

    // 3. Check for leftover placeholder comments like /* впишіть код сюди */
    const comment = ['/* впишіть код сюди */', '/* впишите код сюда */', '/* your code here */'].find(placeholder => code.includes(placeholder));
    if (comment) {
        const errorLog = [
            t("starting"),
            `[1/1] active.spec.ts › ${taskTitle}`,
            ``,
            `  ✗ ${t("placeholder", { comment })}`,
            `  💡 ${t("replacePlaceholder")}`,
            ``,
            t("failed", { time: 35 })
        ].join('\n');
        return { isValid: false, logs: errorLog };
    }

    let consoleSection = ""
    if (isPureCodeTask) {
        const execution = await runIsolatedTypescript(compiled.outputText, "script")
        if (execution.outcome === "unavailable") return { unavailable: true }
        if (execution.outcome === "failed") {
            return { isValid: false, logs: t("executionError", { error: execution.output || t("executionFailed") }) }
        }
        if (execution.output) consoleSection = "[" + t("console") + "]\n" + execution.output + "\n\n"
    }

    // 5. Handling Pure TypeScript/JavaScript Tasks (Level 0)
    if (isPureCodeTask) {
        const passedSteps: string[] = [t("syntax")];
        const failedSteps: string[] = [];

        // Check specific Level 0 task requirements
        if (combinedText.includes('appUrl') && combinedText.includes('ecommerce.test/login')) {
            if (/const\s+appUrl\s*=/.test(code)) {
                if (code.includes('https://ecommerce.test/login')) {
                    passedSteps.push(t("appUrlSet"));
                } else {
                    failedSteps.push(t("appUrlValue"));
                }
            } else {
                failedSteps.push(t("appUrlMissing"));
            }
        }

        if (combinedText.includes('maxRetries')) {
            if (/const\s+maxRetries\s*=/.test(code)) {
                if (/maxRetries\s*=\s*3\b/.test(code)) {
                    passedSteps.push(t("maxRetriesSet"));
                } else {
                    failedSteps.push(t("maxRetriesValue"));
                }
            } else {
                failedSteps.push(t("maxRetriesMissing"));
            }
        }

        if (combinedText.includes('currentAttempt')) {
            if (/let\s+currentAttempt\s*=/.test(code)) {
                passedSteps.push(t("attemptDeclared"));
                if (code.includes('currentAttempt++') || code.includes('++currentAttempt') || code.includes('currentAttempt += 1') || code.includes('currentAttempt+=1') || code.includes('currentAttempt + 1') || code.includes('currentAttempt+1')) {
                    passedSteps.push(t("attemptIncreased"));
                } else {
                    failedSteps.push(t("attemptIncrease"));
                }
            } else {
                failedSteps.push(t("attemptMissing"));
            }
        }

        if (combinedText.includes('isLoggedIn')) {
            if (/let\s+isLoggedIn\s*=/.test(code)) {
                passedSteps.push(t("loginDeclared"));
                if (/isLoggedIn\s*=\s*true\b/.test(code)) {
                    passedSteps.push(t("loginSet"));
                } else {
                    failedSteps.push(t("loginValue"));
                }
            } else {
                failedSteps.push(t("loginMissing"));
            }
        }

        if (code.includes('console.log')) {
            passedSteps.push(t("consoleLog"));
        }

        // Default verification if no specific rules triggered
        if (passedSteps.length === 1 && failedSteps.length === 0) {
            passedSteps.push(t("success"));
        }

        if (failedSteps.length > 0) {
            const errorLog = [
                consoleSection + t("starting"),
                `[1/1] active.spec.ts › ${taskTitle}`,
                ``,
                ...passedSteps.map(s => `  ✓ ${s}`),
                ...failedSteps.map(s => `  ✗ ${s}`),
                ``,
                t("failed", { time: 65 })
            ].join('\n');
            return { isValid: false, logs: errorLog };
        }

        const successLog = [
            consoleSection + t("starting"),
            `[1/1] active.spec.ts › ${taskTitle}`,
            ``,
            ...passedSteps.map(s => `  ✓ ${s}`),
            ``,
            t("passed", { time: 120 })
        ].join('\n');
        return { isValid: true, logs: successLog };
    }

    // 6. Playwright Test Requirements validation (Level 1+)
    const requirementText = `${getTaskRequirements(taskRecord?.description || '')} ${taskRecord?.initialCode || ''}`;
    const passedSteps: string[] = [t("browserSyntax")];
    const failedSteps: string[] = [];

    // Test declaration check
    if (/test\s*\(/.test(code)) {
        passedSteps.push(t("testDeclared"));
    } else {
        failedSteps.push(t("testMissing"));
    }

    // Callback argument check
    if (/async\s*\(\s*\{\s*page\s*\}\s*\)/.test(code) || /async\s*\(page\)/.test(code)) {
        passedSteps.push(t("pageFixture"));
    } else if (taskRecord?.initialCode?.includes('{ page }')) {
        failedSteps.push(t("pageFixtureMissing"));
    }

    // URL / Navigation requirement
    const urlPattern = /https?:\/\/[^\s'")`<>]+/;
    const starterLines: string[] = (taskRecord?.initialCode || '').split(/\r?\n/);
    const navigationLine = starterLines.find(line => /\bpage\.goto\s*\(/.test(line) && urlPattern.test(line))
        || starterLines.find(line => /\bTODO\b/i.test(line) && /перейд|відкрий|открой|navigat|\bopen\b|\bvisit\b/i.test(line) && urlPattern.test(line));
    // A fixture loaded via setContent does not navigate to URLs shown in the theory.
    const usesLocalFixture = starterLines.some(line => /^\s*(?:await\s+)?page\.setContent\s*\(/.test(line));
    const targetUrl = navigationLine?.match(urlPattern)?.[0]
        || (usesLocalFixture ? undefined : requirementText.match(urlPattern)?.[0]);

    if (usesLocalFixture && !/\bpage\.setContent\s*\(/.test(code)) {
        failedSteps.push(t("localFixtureMissing"));
    }

    if (targetUrl) {
        const urlDomain = targetUrl.replace(/^https?:\/\//, '').split('/')[0];
        
        if (code.includes('page.goto')) {
            const hasCorrectUrl = code.includes(targetUrl) || code.includes(urlDomain);
            if (hasCorrectUrl) {
                passedSteps.push(t("navigationChecked", { url: targetUrl }));
            } else {
                failedSteps.push(t("navigationWrongUrl", { url: targetUrl }));
            }
        } else {
            failedSteps.push(t("navigationMissing", { url: targetUrl }));
        }
    }

    // Expect assertions requirement
    const mentionsExpect = requirementText.includes('expect') ||
                           requirementText.includes('toHave') ||
                           requirementText.includes('toBe');
    
    if (mentionsExpect) {
        if (/expect\s*\(/.test(code)) {
            if (requirementText.includes('toHaveTitle')) {
                if (code.includes('toHaveTitle')) {
                    passedSteps.push(t("titleChecked"));
                } else {
                    failedSteps.push(t("titleMissing"));
                }
            } else if (requirementText.includes('toHaveText')) {
                if (code.includes('toHaveText')) {
                    passedSteps.push(t("textChecked"));
                } else {
                    failedSteps.push(t("textMissing"));
                }
            } else if (requirementText.includes('toBeVisible')) {
                if (code.includes('toBeVisible')) {
                    passedSteps.push(t("visibilityChecked"));
                } else {
                    failedSteps.push(t("visibilityMissing"));
                }
            } else if (requirementText.includes('toHaveCount')) {
                if (code.includes('toHaveCount')) {
                    passedSteps.push(t("countChecked"));
                } else {
                    failedSteps.push(t("countMissing"));
                }
            } else {
                passedSteps.push(t("assertionChecked"));
            }
        } else {
            failedSteps.push(t("assertionMissing"));
        }
    }

    // Click requirement
    if (taskRecord?.id === 107) {
        if (!/\.dblclick\s*\(|\.click\s*\(\s*\{[^}]*\bclickCount\s*:\s*2\b/.test(code)) {
            failedSteps.push(t("doubleClickMissing"));
        }
    } else if (taskRecord?.id === HOVER_LESSON_ID) {
        if (!/\.hover\s*\(/.test(code)) failedSteps.push(t("hoverMissing"));
    } else if (taskRecord?.id === 1035) {
        if (!/\.press\s*\(\s*(['"`])Enter\1\s*\)/.test(code)) failedSteps.push(t("todoEnterMissing"));
        if (!/\.toBeChecked\s*\(/.test(code)) failedSteps.push(t("todoCheckedMissing"));
    } else if (requirementText.includes('.click(') || requirementText.includes('клік')) {
        if (code.includes('.click(')) {
            passedSteps.push(t("clickChecked"));
        } else {
            failedSteps.push(t("clickMissing"));
        }
    }

    // Fill requirement
    if (requirementText.includes('.fill(') || requirementText.includes('введення тексту')) {
        if (code.includes('.fill(')) {
            passedSteps.push(t("fillChecked"));
        } else {
            failedSteps.push(t("fillMissing"));
        }
    }

    const requiredMethods: Record<number, readonly string[]> = {
        108: ["setViewportSize", "toBeVisible"],
        109: ["toBeVisible"],
        110: ["toHaveText"],
        111: ["reload", "toHaveURL"],
    };
    for (const method of requiredMethods[taskRecord?.id] ?? []) {
        if (!new RegExp(`\\.${method}\\s*\\(`).test(code)) {
            failedSteps.push(t("lessonMethodMissing", { method }));
        }
    }

    // If any failed steps exist
    if (failedSteps.length > 0) {
        const errorLog = [
            consoleSection + t("starting"),
            `[1/1] active.spec.ts › ${taskTitle}`,
            ``,
            ...passedSteps.map(s => `  ✓ ${s}`),
            ...failedSteps.map(s => `  ✗ ${s}`),
            ``,
            t("requirementsFailed"),
            t("failed", { time: 95 })
        ].join('\n');
        return { isValid: false, logs: errorLog };
    }

    // All requirements passed!
    const successLog = [
        consoleSection + t("starting"),
        `[1/1] active.spec.ts › ${taskTitle}`,
        ``,
        ...passedSteps.map(s => `  ✓ ${s}`),
        ``,
        t("requirementsChecked")
    ].join('\n');

    return { isValid: true, logs: successLog };
}


