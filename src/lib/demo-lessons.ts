export function isPaidLevelOneLesson(level: number | null, order: number | null) {
    return level === 1 && (order ?? 0) > 8
}
