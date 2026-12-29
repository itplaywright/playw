"use client"

import type { CourseLanguage } from "@/db/schema"
import { useEffect, useId, useRef, useState } from "react"
import { configureStudentTypeScript } from "@/lib/student-editor-types"

import Editor, { loader } from "@monaco-editor/react"
import { MONACO_ASSET_ROOT } from "@/lib/monaco-assets"

// Serve the same pinned AMD build from the project CDN, without a third-party dependency.
loader.config({ paths: { vs: MONACO_ASSET_ROOT + "/vs" } })

interface CodeEditorProps {
    value?: string
    defaultValue?: string
    onChange?: (value: string | undefined) => void
    readOnly?: boolean
    language?: CourseLanguage
    starterCode?: string
}

export default function CodeEditor({ value, defaultValue, onChange, readOnly, language = "typescript", starterCode }: CodeEditorProps) {
    const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "")
    const modelPath = language === "typescript" ? "file:///student/" + instance + "/active.spec.ts" : undefined
    const [typesFailed, setTypesFailed] = useState(false)
    const cleanup = useRef<(() => void) | undefined>(undefined)
    const starterRef = useRef(starterCode)
    starterRef.current = starterCode
    useEffect(() => () => cleanup.current?.(), [])

    const handleEditorDidMount: import("@monaco-editor/react").OnMount = (editor, monaco) => {
        if (language !== "typescript") return
        const api = monaco as typeof import("monaco-editor")
        void configureStudentTypeScript(api).catch(() => setTypesFailed(true))

        // Only demote diagnostics caused by missing exercise members on the exact,
        // unmodified official starter. Actual code edits retain normal validation.
        const expectedIncomplete = new Set([2304, 2339, 2551, 2552, 2554, 2564, 2741, 2739, 2322, 2345, 2355, 2391, 2454, 2769, 18004, 2693])
        const diagnosticCode = (marker: import("monaco-editor").editor.IMarker) => Number(typeof marker.code === "object" ? marker.code.value : marker.code)
        let changing = false
        const onMarkers = api.editor.onDidChangeMarkers(resources => {
            const model = editor.getModel()
            const starter = starterRef.current
            if (!model || !starter || changing || !resources.some(uri => uri.toString() === model.uri.toString())) return
            if (model.getValue().replace(/\r\n/g, "\n") !== starter.replace(/\r\n/g, "\n") || !/TODO|\/\*/i.test(starter)) return
            const markers = api.editor.getModelMarkers({ resource: model.uri })
            const owners = new Set(markers.filter(marker => marker.severity === api.MarkerSeverity.Error && expectedIncomplete.has(diagnosticCode(marker))).map(marker => marker.owner))
            if (!owners.size) return
            changing = true
            try {
                for (const owner of owners) {
                    api.editor.setModelMarkers(model, owner, markers.filter(marker => marker.owner === owner).map(marker => marker.severity === api.MarkerSeverity.Error && expectedIncomplete.has(diagnosticCode(marker)) ? {
                        ...marker, severity: api.MarkerSeverity.Hint,
                    } : marker))
                }
            } finally { changing = false }
        })
        cleanup.current?.()
        cleanup.current = () => onMarkers.dispose()
    }

    return (
        <div className="relative h-full w-full">
        {typesFailed && <p role="status" className="absolute right-2 top-2 z-10 rounded bg-amber-900 px-2 py-1 text-xs text-white">Editor types unavailable; reload to retry.</p>}
        <Editor
            height="100%"
            width="100%"
            loading={<div role="status" className="flex h-full w-full items-center justify-center bg-[#1e1e1e] text-slate-300"><span className="h-7 w-7 animate-spin rounded-full border-2 border-slate-500 border-t-blue-400" aria-hidden="true" /><span className="sr-only">Loading editor</span></div>}
            language={language}
            path={modelPath}
            value={value}
            defaultValue={defaultValue}
            theme="vs-dark"
            onMount={handleEditorDidMount}
            options={{
                minimap: { enabled: false },
                fontSize: 14,
                wordWrap: "bounded",
                wordWrapColumn: 120,
                lineNumbersMinChars: 3,
                scrollbar: { alwaysConsumeMouseWheel: false },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                readOnly: readOnly,
            }}
            onChange={onChange}
        />
        </div>
    )
}
