import { NextResponse } from "next/server"
import ts from "typescript"
import { auth } from "@/lib/auth"
import fs from "fs"
import path from "path"
import os from "os"
import { exec } from "child_process"
import { promisify } from "util"
import { db } from "@/db"
import { results, tasks, tracks, users } from "@/db/schema"
import { eq } from "drizzle-orm"
import vm from "node:vm"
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

const execAsync = promisify(exec)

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
        const permissions = await getUserPermissions(session.user.id, (session.user as any).role)

        let taskId: number | undefined;
        if (!json) return NextResponse.json({ error: t("invalidRequest") }, { status: 400 })
        const code = json.code ?? "";
        if (typeof code !== "string") return NextResponse.json({ error: t("invalidRequest") }, { status: 400 })
        taskId = json.taskId;

        let taskRecord: any = null;
        if (taskId) {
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
                columns: { programmingLanguage: true },
            })
            if (!permissions.isAdmin && (!foundTask.isActive || (foundTask.track && !foundTask.track.isActive)
                || (foundTask.track?.courseLanguage ?? "typescript") !== getCourseLanguage(user?.programmingLanguage))) {
                return NextResponse.json({ error: t("taskUnavailable") }, { status: 404 })
            }
            const localizedTitle = locale === "ru" ? foundTask.titleRu : locale === "en" ? foundTask.titleEn : foundTask.title
            taskRecord = {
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
        }

        // HYBRID APPROACH:
        // Local Dev: Use visible 'tests-runtime' so user can open it in VS Code
        // Production: Use os.tmpdir() or strict runner
        const isDev = process.env.NODE_ENV !== "production";
        const browserServiceUrl = process.env.BROWSER_SERVICE_URL;

        let status: "passed" | "failed" = "failed"
        let logs = ""
        let details: string | undefined

        // In production without browser service, or if task is pure JS/TS (Level 0), use smart simulated runner
        const isPureCodeTask = !code.includes("test(") && !code.includes("@playwright/test");

        if (taskRecord?.track?.courseLanguage === "typescript" && taskRecord.track.order === 1 && taskRecord.numbering === DEMO_FINAL_NUMBER) {
            const result = await runTypescriptDemo(code, taskRecord.expectedResult)
            const outcome = result.outcome === "passed" ? t("demoPassed") : result.outcome === "failed" ? t("demoFailed") : t("demoUnavailable")
            logs = [`solution.mts › ${taskRecord.title}`, result.output, outcome].filter(Boolean).join("\n")
            status = result.outcome === "passed" ? "passed" : "failed"
        } else if (taskRecord?.track?.courseLanguage === "csharp") {
            const result = await runCSharpTask(code, taskRecord.expectedResult)
            const outcome = result.outcome === "passed" ? t("csharpPassed") : result.outcome === "failed" ? t("csharpFailed") : t("csharpUnavailable")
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
        } else if (isPureCodeTask || (!isDev && !browserServiceUrl)) {
            const report = validateAndSimulateTask(code, taskRecord, t);
            if (!isPureCodeTask && report.isValid) {
                return NextResponse.json({ logs: report.logs, status: "checked" })
            }
            logs = report.logs;
            status = report.isValid ? "passed" : "failed";
        } else {
            let runtimeDir: string;
            if (isDev) {
                runtimeDir = path.join(process.cwd(), "tests-runtime");
            } else {
                runtimeDir = path.join(os.tmpdir(), "itplatform-tests", `request-${Date.now()}-${Math.random()}`);
            }

            if (!fs.existsSync(runtimeDir)) {
                fs.mkdirSync(runtimeDir, { recursive: true })
            }

            const testFilePath = path.join(runtimeDir, "active.spec.ts")
            const configFilePath = path.join(runtimeDir, "playwright.config.ts")
            fs.writeFileSync(testFilePath, code)

            const configContent = `
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './',
  use: {
    ${browserServiceUrl ? `connectOptions: { wsEndpoint: '${browserServiceUrl}' },` : ''}
    headless: true,
  },
  reporter: 'line',
});`
            fs.writeFileSync(configFilePath, configContent)

            try {
                const safeTestFilePath = testFilePath.replace(/\\/g, "/")
                const safeConfigFilePath = configFilePath.replace(/\\/g, "/")
                const nodeModulesPath = path.join(process.cwd(), "node_modules")
                const configArg = `--config="${safeConfigFilePath}"`

                const command = `npx playwright test "${safeTestFilePath}" ${configArg} --reporter=line`
                const { stdout, stderr } = await execAsync(command, {
                    env: {
                        ...process.env,
                        NODE_PATH: nodeModulesPath,
                        npm_config_cache: path.join(os.tmpdir(), ".npm"),
                    }
                })
                logs = stdout || stderr
                status = "passed"
            } catch (error: any) {
                logs = [error.stdout, error.stderr].filter(Boolean).join("\n") || error.message;
                status = "failed";
            }
        }

        // Sanitize logs: remove ANSI escape codes
        const sanitizedLogs = logs ? logs.replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '').trim() : "";

        try {
            // Save result to DB
            const payload = {
                userId: session.user.id,
                taskId: taskId ? Number(taskId) : null,
                status: status,
                logs: sanitizedLogs,
            }
            await db.insert(results).values(payload);
        } catch (dbError: any) {
            console.error("--- DATABASE INSERT FAILED ---", dbError.message);
        }

        return NextResponse.json({ logs: sanitizedLogs, status, details })
    } catch (error: any) {
        console.error("--- CRITICAL TASK EXECUTION ERROR ---", error)
        return NextResponse.json({ 
            logs: t("executionError", { error: error.message || t("executionFailed") }),
            status: "failed",
            error: error.message 
        }, { status: 200 })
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

function stripTypeScriptTypes(code: string): string {
    const result = ts.transpileModule(code, {
        compilerOptions: {
            target: ts.ScriptTarget.ES2022,
            module: ts.ModuleKind.CommonJS,
            removeComments: false,
        },
    })
    return result.outputText
}

function executeInSandbox(code: string): { success: boolean, logs: string[], error?: string, scope: Record<string, any> } {
    const capturedLogs: string[] = [];
    const sandboxScope: Record<string, any> = {};

    const sandbox = {
        exports: Object.create(null),
        console: {
            log: (...args: any[]) => capturedLogs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
            info: (...args: any[]) => capturedLogs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
            warn: (...args: any[]) => capturedLogs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
            error: (...args: any[]) => capturedLogs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
        },
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval,
        Math,
        Date,
        JSON,
        String,
        Number,
        Boolean,
        Array,
        Object,
        RegExp,
    };

    try {
        const script = new vm.Script(stripTypeScriptTypes(code));
        const context = vm.createContext(sandbox);
        script.runInContext(context, { timeout: 1500 });

        // Extract declared variables from context
        for (const key of Object.keys(sandbox)) {
            if (!['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Math', 'Date', 'JSON', 'String', 'Number', 'Boolean', 'Array', 'Object', 'RegExp', 'console'].includes(key)) {
                sandboxScope[key] = (sandbox as any)[key];
            }
        }

        return { success: true, logs: capturedLogs, scope: sandboxScope };
    } catch (e: any) {
        return { success: false, logs: capturedLogs, error: e.message, scope: sandboxScope };
    }
}

function validateAndSimulateTask(code: string, taskRecord: any, t: RunnerTranslations): { isValid: boolean, logs: string } {
    const taskTitle = taskRecord?.title || t("defaultTitle");
    const combinedText = `${taskRecord?.description || ''} ${taskRecord?.initialCode || ''}`;
    const isPureCodeTask = !code.includes("test(") && !code.includes("@playwright/test");
    const syntaxError = ts.transpileModule(code, {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
        reportDiagnostics: true,
    }).diagnostics?.find(diagnostic => diagnostic.category === ts.DiagnosticCategory.Error);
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
    if (isUnchangedTaskStarter(code, [taskRecord?.initialCode], "typescript")) {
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

    // Browser exercises only receive static checks in this branch.
    const execution = isPureCodeTask
        ? executeInSandbox(code)
        : { success: true, logs: [], scope: {}, error: undefined };

    let consoleSection = "";
    if (execution.logs.length > 0) {
        consoleSection = `[${t("console")}]\n${execution.logs.join('\n')}\n\n`;
    }

    if (!execution.success && isPureCodeTask) {
        const errorLog = [
            consoleSection + t("starting"),
            `[1/1] active.spec.ts › ${taskTitle}`,
            ``,
            `  ✗ ${t("executionError", { error: execution.error || t("executionFailed") })}`,
            ``,
            t("failed", { time: 45 })
        ].join('\n');
        return { isValid: false, logs: errorLog };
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


