export const demoLessons = 2
export const totalLessons = 6
export const demoMissions = 3
export const totalMissions = 20

export function aiFeature(locale: string, demo: boolean) {
    const count = demo ? demoLessons : totalLessons
    const missions = demo ? demoMissions : totalMissions
    if (locale === "en") return `AI QA Lab · ${missions} missions + ${count} prompt guides`
    if (locale === "ru") return `AI QA Lab · ${missions} ${demo ? "миссии" : "миссий"} + ${count} ${demo ? "урока" : "уроков"} по промптам`
    return `AI QA Lab · ${missions} ${demo ? "місії" : "місій"} + ${count} ${demo ? "уроки" : "уроків"} про промпти`
}
