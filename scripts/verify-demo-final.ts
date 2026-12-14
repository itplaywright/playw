import { demoFinalTasks } from "./demo-final-tasks"
import { runCSharpTask } from "../src/lib/csharp-runner"
import { runPythonTask } from "../src/lib/python-runner"
import { runTypescriptDemo } from "../src/lib/typescript-demo-runner"

const implementations = {
    typescript: [
        'await page.getByLabel("Email").fill(email);\n    await page.getByRole("button", { name: "Send request" }).click();\n    if (await page.getByRole("status").innerText() !== "Request sent") throw new Error("Missing confirmation");',
        'await page.getByLabel("Email").fill(email);\n    await page.getByRole("button", { name: "Send request" }).click();\n    if (await page.getByRole("alert").innerText() !== "Enter a valid email") throw new Error("Missing validation message");',
    ],
    python: [
        'page.get_by_label("Email").fill(email)\n    page.get_by_role("button", name="Send request").click()\n    expect(page.get_by_role("status")).to_have_text("Request sent")',
        'page.get_by_label("Email").fill(email)\n    page.get_by_role("button", name="Send request").click()\n    expect(page.get_by_role("alert")).to_have_text("Enter a valid email")',
    ],
    csharp: [
        'await page.GetByLabel("Email").FillAsync(email);\n        await page.GetByRole(AriaRole.Button, new() { Name = "Send request" }).ClickAsync();\n        await Assertions.Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync("Request sent");',
        'await page.GetByLabel("Email").FillAsync(email);\n        await page.GetByRole(AriaRole.Button, new() { Name = "Send request" }).ClickAsync();\n        await Assertions.Expect(page.GetByRole(AriaRole.Alert)).ToHaveTextAsync("Enter a valid email");',
    ],
}

async function main() {
    const runners = { typescript: runTypescriptDemo, python: runPythonTask, csharp: runCSharpTask }
    await Promise.all(demoFinalTasks.map(async ({ language, task }) => {
        let index = 0
        const correct = task.initialCodeEn.replace(/throw new (?:Error\("TODO"\)|NotImplementedException\(\));|raise NotImplementedError\(\)/g, () => implementations[language][index++])
        const broken = correct.replaceAll("FillAsync(email)", 'FillAsync("same@example.test")')
            .replaceAll(".fill(email)", '.fill("same@example.test")')
        if (index !== 2 || broken === correct) throw new Error("Invalid reference fixture " + language)
        const run = runners[language]
        const reference = await run(correct, task.expectedResult)
        const rejected = await run(broken, task.expectedResult)
        if (reference.outcome !== "passed" || rejected.outcome !== "failed") {
            throw new Error(JSON.stringify({ language, reference, rejected }))
        }
        console.log(language + ": browser scenarios passed; hardcoded email rejected")
    }))
}

main().catch(error => { console.error(error.message); process.exitCode = 1 })
