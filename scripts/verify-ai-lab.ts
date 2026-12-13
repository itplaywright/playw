import assert from "node:assert/strict"
import { attemptPoints, promptLesson, restoreScore, validCriterion } from "../src/app/[locale]/ai/coach"
import { missionsFor } from "../src/app/[locale]/ai/missions"
import { totalMissions } from "../src/lib/ai-module"

for (const text of ["", ".", "   ", "?!…", "🎯", "a a a", "123 456 789"]) {
    assert.equal(validCriterion(text), false)
}
for (const text of ["Після скасування місто не змінилось", "Два чека соответствуют одному платежу", "Expect exactly one charge"]) {
    assert.equal(validCriterion(text), true)
}
assert.deepEqual([0, 1, 2, 10, 40, 60, 90, 100].map(restoreScore), [0, 50, 100, 10, 40, 60, 90, 100])
assert.deepEqual([-1, 7, 101, "100", null].map(restoreScore), Array(5).fill(undefined))
for (const points of [0, 10, 20, 30, 40]) {
    assert.equal(attemptPoints(points, false, false), points)
    assert.equal(attemptPoints(points, false, true), points + 30)
    assert.equal(attemptPoints(points, true, true), points + 60)
}
for (const language of ["typescript", "python", "csharp"] as const) {
    for (const locale of ["uk", "ru", "en"]) {
        const missions = missionsFor(locale, language)
        assert.equal(missions.length, totalMissions)
        for (const key of ["theory", "instruction", "input"] as const) {
            assert.equal(new Set(missions.map(m => m.lesson[key])).size, totalMissions)
        }
        for (const [i, mission] of missions.entries()) {
            const { blocks } = promptLesson(locale, mission, i)
            assert.equal(blocks.length, 4)
            for (const block of blocks) {
                assert.equal(new Set(block.options).size, 2)
                assert.ok(block.options.every(option => option.trim()))
                assert.ok(block.reason.trim())
            }
            const demo = mission.lesson
            assert.ok(demo.observation && demo.finding && demo.verify && demo.terms.length)
            assert.equal(Boolean(demo.patch), mission.challenge?.kind === "code")
            if (demo.patch) {
                assert.ok(demo.patch.includes({ typescript: "await ", python: "(", csharp: "Async(" }[language]))
            }
        }
    }
}
console.log("AI QA Lab checks passed")
