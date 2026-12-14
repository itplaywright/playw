import { CSHARP_CODING_CHALLENGES } from "../src/lib/csharpCodingChallenges"
import { getCSharpCodingChecks } from "../src/lib/csharpCodingChecks"
import { getQuestionsForLevel } from "../src/lib/interviewBank"
import { runCSharpTask } from "../src/lib/csharp-runner"

async function main() {
    for (const challenge of CSHARP_CODING_CHALLENGES) {
        if (getQuestionsForLevel(challenge.level, 5, "csharp").some(question => question.id < 201)) {
            throw new Error("Unexpected question bank")
        }
        const checks = getCSharpCodingChecks(challenge.id)
        if (!checks) throw new Error("Missing checks: " + challenge.id)
        const [solution, starter] = await Promise.all([runCSharpTask(challenge.solutionCode, checks), runCSharpTask(challenge.starterCode, checks)])
        if (solution.outcome !== "passed" || starter.outcome !== "failed") throw new Error(JSON.stringify({ challenge: challenge.id, solution, starter }))
        console.log(challenge.id + ": solution passed, starter failed")
    }
}

main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
})
