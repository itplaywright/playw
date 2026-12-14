import { advancedLessons } from "./advanced"
import { foundations } from "./foundations"
import { firstBrowserLessons, levelTitle } from "./browser"
import { capstone } from "./capstone"
import type { Module } from "./lesson"

export const csharpTargetCounts = [15, 38, 15, 13, 12, 10, 10, 10, 10, 10, 10]
export const csharpModules: Module[] = [foundations, firstBrowserLessons, ...advancedLessons].map((lessons, order) => ({
    order,
    title: [
        "Рівень " + order + " — " + levelTitle[order][0] + " · C#",
        "Уровень " + order + " — " + levelTitle[order][1],
        "Level " + order + " — " + levelTitle[order][2],
    ],
    lessons: lessons.map((entry, index) => capstone[order]?.[index + 1] ?? entry),
}))
