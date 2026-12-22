const assignmentHeading = /^(?:завдання|задание|tasks?|assignment|instructions|task instructions|exercise|практика)(?:\s*[:.!])?$/iu

export function getTaskRequirements(description: string) {
    const sections = description.split(/\r?\n/)
    let fence: string | undefined
    let start = -1
    let level = 0
    for (const [index, line] of sections.entries()) {
        const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
        if (marker) {
            if (!fence) fence = marker
            else if (marker[0] === fence[0] && marker.length >= fence.length) fence = undefined
            continue
        }
        if (fence) continue
        const heading = /^\s*(#{2,6})\s+(.+?)\s*$/.exec(line)
        if (!heading) continue
        if (start >= 0 && heading[1].length <= level) return sections.slice(start, index).join("\n")
        const label = heading[2].replace(/^[^\p{L}]+/u, "").replace(/[#*]+$/u, "").trim()
        if (start === -1 && assignmentHeading.test(label)) {
            start = index + 1
            level = heading[1].length
        }
    }
    return start < 0 ? description : sections.slice(start).join("\n")
}
