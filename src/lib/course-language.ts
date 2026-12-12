import type { CourseLanguage } from "@/db/schema"

export function getCourseLanguage(programmingLanguage: string | null | undefined): CourseLanguage {
    return programmingLanguage === "python" || programmingLanguage === "csharp" ? programmingLanguage : "typescript"
}
