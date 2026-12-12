export const demoLessons = 2
export const totalLessons = 6
export const demoMissions = 3
export const totalMissions = 20
export const generalPrompts = 40

export function aiFeature(locale: string, demo: boolean) {
    const count = demo ? demoLessons : totalLessons
    const missions = demo ? demoMissions : totalMissions
    const prompts = generalPrompts + missions
    if (locale === "en") return `AI QA Lab · ${missions} missions, ${prompts} prompts, ${count} lessons`
    if (locale === "ru") return `AI QA Lab · ${missions} ${demo ? "миссии" : "миссий"}, ${prompts} ${demo ? "промпта" : "промптов"}, ${count} ${demo ? "урока" : "уроков"}`
    return `AI QA Lab · ${missions} ${demo ? "місії" : "місій"}, ${prompts} ${demo ? "промпти" : "промптів"}, ${count} ${demo ? "уроки" : "уроків"}`
}
