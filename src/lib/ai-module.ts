export const demoLessons = 2
export const totalLessons = 6

export function aiFeature(locale: string, demo: boolean) {
    const count = demo ? demoLessons : totalLessons
    if (locale === "en") return `AI for QA · ${count} hands-on prompting lessons`
    if (locale === "ru") return `AI для QA · ${count} ${demo ? "урока" : "уроков"} по созданию промптов`
    return `AI для QA · ${count} ${demo ? "уроки" : "уроків"} зі створення промптів`
}
