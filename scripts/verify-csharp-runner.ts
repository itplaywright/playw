import { csharpModules, csharpTargetCounts } from "./csharp-course/catalog"
import { runCSharpTask } from "../src/lib/csharp-runner"

async function main() {
    for (const [i, module] of csharpModules.entries()) {
        if (module.lessons.length !== csharpTargetCounts[i]) throw Error("Wrong task count at level " + i)
    }
    const snapshot = process.argv[2]
    if (!snapshot) throw Error("Pass a runner snapshot ID")
    if (process.argv.includes("--capstone")) {
        const samples = [csharpModules[9].lessons[9], csharpModules[10].lessons[9]]
        await Promise.all(samples.map(async lesson => {
            const reference = await runCSharpTask(lesson.reference, lesson.checks, snapshot)
            const starter = await runCSharpTask(lesson.starters[0], lesson.checks, snapshot)
            if (reference.outcome !== "passed" || starter.outcome !== "failed") {
                throw Error(JSON.stringify({ title: lesson.title[2], reference, starter }))
            }
            console.log(lesson.title[2] + ": reference passed, starter failed")
        }))
        return
    }
    const foundations = csharpModules[0].lessons.slice(0, 2)
    const browser = csharpModules[1].lessons[0]
    for (const lesson of [...foundations, browser]) {
        const corrected = await runCSharpTask(lesson.reference, lesson.checks, snapshot)
        const starter = await runCSharpTask(lesson.starters[0], lesson.checks, snapshot)
        if (corrected.outcome !== "passed" || starter.outcome !== "failed") {
            throw Error(JSON.stringify({ title: lesson.title[2], corrected, starter }))
        }
        console.log(lesson.title[2] + ": reference passed, starter failed")
    }
    const assertion = csharpModules[2].lessons[0]
    const [corrected, noOp] = await Promise.all([
        runCSharpTask(assertion.reference, assertion.checks, snapshot),
        runCSharpTask("using Microsoft.Playwright; public static class Solution { public static Task Solve(IPage page, string eventName) => Task.CompletedTask; }", assertion.checks, snapshot),
    ])
    if (corrected.outcome !== "passed" || noOp.outcome !== "failed") {
        throw Error(JSON.stringify({ title: assertion.title[2], corrected, noOp }))
    }
    console.log("Assertion exercise rejects a no-op solution.")
    console.log(csharpModules.length + " levels, " + csharpModules.flatMap(module => module.lessons).length + " exercises")
}

main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
})
