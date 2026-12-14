import { baseCurriculum } from "./base"
import { additionsByLevel } from "./catalog"
import type { Lesson, Localized } from "./lesson"
import { automationTheory } from "./theory-automation"
import { browserTheory } from "./theory-browser"
import { deliveryTheory } from "./theory-delivery"
import { foundationTheory } from "./theory-foundations"
import { qualityTheory } from "./theory-quality"
import type { Theory } from "./theory-unit"

export const theoryUnits = [
    ...foundationTheory, ...browserTheory, ...automationTheory, ...qualityTheory, ...deliveryTheory,
]

const labels = [
    ["Ситуація з QA", "Як це працює", "Робочий приклад", "Типова помилка", "Завдання"],
    ["Ситуация из QA", "Как это работает", "Рабочий пример", "Типичная ошибка", "Задание"],
    ["QA scenario", "How it works", "Working example", "Common pitfall", "Your exercise"],
]

function formatLesson(lesson: Lesson, topic: Theory): Lesson {
    return {
        ...lesson,
        description: lesson.description.map((previous, index) => {
            const [scenario, how, example, pitfall, exercise] = labels[index]
            const prompt = previous
                .replace(/^## (?:Матеріал і завдання|Материал и задание|Lesson and exercise)\s*\n+/, "")
                .replace(/\n+\x60\x60\x60python\ndef [^\n]+\n    pass\n\x60\x60\x60\n*/, "\n\n")
                .trim()
            return [
                "## " + scenario,
                topic.context[index],
                "### " + how,
                topic.explanation[index],
                "### " + example,
                "\x60\x60\x60python\n" + topic.example + "\n\x60\x60\x60",
                "### " + pitfall,
                topic.pitfall[index],
                "## " + exercise,
                prompt,
            ].join("\n\n")
        }) as Localized,
    }
}

export function originalCurriculum() {
    return baseCurriculum.map(module => ({
        ...module,
        lessons: [...module.lessons, ...additionsByLevel[module.order]],
    }))
}

export function theoryCurriculum(modules = originalCurriculum()) {
    const lookup = new Map<string, Theory>()
    for (const topic of theoryUnits) {
        for (const exercise of topic.exercises) {
            if (lookup.has(exercise)) throw new Error("Duplicated Python theory topic for " + exercise)
            lookup.set(exercise, topic)
        }
    }

    return modules.map(module => ({
        ...module,
        lessons: module.lessons.map(lesson => {
            const exercise = lesson.starter.match(/^(?:def|class) ([A-Za-z_]\w*)/m)?.[1]
            const topic = exercise && lookup.get(exercise)
            if (!topic) throw new Error("Missing Python theory for " + (exercise ?? lesson.title[2]))
            lookup.delete(exercise)
            return formatLesson(lesson, topic)
        }),
    }))
}
