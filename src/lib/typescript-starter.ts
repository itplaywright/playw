import ts from "typescript"

// Only repair empty placeholders explicitly present in official starter comments.
// The placeholders are not solutions. The runner must still reject unchanged starters.
export function normalizeTypeScriptStarter(starter: string | null | undefined): string {
    if (!starter) return starter ?? ""
    let source = starter
    for (let attempt = 0; attempt < 120; attempt++) {
        const file = ts.createSourceFile("starter.ts", source, ts.ScriptTarget.Latest, false)
        const diagnostics = (file as ts.SourceFile & { parseDiagnostics?: readonly ts.DiagnosticWithLocation[] }).parseDiagnostics ?? []
        const edits: { start: number; end: number; value: string }[] = []
        for (const diagnostic of diagnostics) {
            if (diagnostic.start === undefined || ![1003, 1109, 1110].includes(diagnostic.code)) continue
            const position = diagnostic.start
            const before = source.slice(0, position)
            const trimmed = before.trimEnd()
            if (!trimmed.endsWith("*/")) continue
            const commentStart = trimmed.lastIndexOf("/*")
            if (commentStart < 0) continue
            const commentEnd = trimmed.length
            if (diagnostic.code === 1003) {
                const prefix = source.slice(0, commentStart)
                const dot = prefix.trimEnd().length - 1
                if (dot < 0 || source[dot] !== ".") continue
                edits.push({start: dot, end: commentEnd, value: "[" + source.slice(commentStart, commentEnd) + '"__TODO__"]'})
            } else {
                const placeholder = diagnostic.code === 1110 ? " any " : " (undefined as any) "
                edits.push({ start: commentEnd, end: commentEnd, value: placeholder })
            }
        }
        if (!edits.length) break
        const unique = new Map(edits.map(edit => [edit.start + ":" + edit.end, edit]))
        for (const edit of [...unique.values()].sort((a,b) => b.start-a.start)) {
            source = source.slice(0,edit.start) + edit.value + source.slice(edit.end)
        }
    }
    return source
}

export function getTypeScriptStarterVariants(starters: readonly (string | null | undefined)[]) {
    return [...new Set(starters.flatMap(starter => starter ? [starter, normalizeTypeScriptStarter(starter)] : []))]
}
