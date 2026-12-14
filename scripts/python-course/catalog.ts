import { level0 } from "./foundations"
import { level1 } from "./basics"
import { level2, level3 } from "./reliability"
import { level4, level5, level6 } from "./workflows"
import { level7, level8 } from "./architecture"
import { level9, level10 } from "./diagnostics"

const levels = [level0, level1, level2, level3, level4, level5, level6, level7, level8, level9, level10]
export const targetCounts = [15, 38, 15, 13, 12, 10, 10, 10, 10, 10, 10]


const reading = [
    "https://docs.python.org/3/tutorial/",
    "https://playwright.dev/python/docs/locators",
    "https://playwright.dev/python/docs/pom",
    "https://playwright.dev/python/docs/api-testing",
    "https://playwright.dev/python/docs/test-runners",
    "https://playwright.dev/python/docs/actionability",
    "https://playwright.dev/python/docs/codegen",
    "https://playwright.dev/python/docs/auth",
    "https://playwright.dev/python/docs/pom",
    "https://playwright.dev/python/docs/debug",
    "https://playwright.dev/python/docs/ci",
]
const readingLabel = ["Документація", "Документация", "Documentation"]

export const additionsByLevel = levels.map((lessons, level) => lessons.map(lesson => ({
    ...lesson,
    description: lesson.description.map((value, index) =>
        value + "\n\n[" + readingLabel[index] + "](" + reading[level] + ")",
    ) as typeof lesson.description,
})))
