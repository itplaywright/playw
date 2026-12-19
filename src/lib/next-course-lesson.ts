type LessonStatus = "completed" | "pending" | "rejected" | "in_progress" | "not_started"

export function getNextCourseLesson<T extends { id: number }>(
    orderedLessons: readonly T[],
    status: (lesson: T) => LessonStatus,
) {
    const current = orderedLessons.filter(lesson => status(lesson) === "in_progress")
    if (current.length) return current[current.length - 1]

    const lastActivity = orderedLessons.findLastIndex(lesson => status(lesson) !== "not_started")
    return orderedLessons.slice(lastActivity + 1).find(lesson => status(lesson) === "not_started")
        ?? orderedLessons.find(lesson => status(lesson) === "not_started")
        ?? orderedLessons.find(lesson => status(lesson) === "rejected")
}
