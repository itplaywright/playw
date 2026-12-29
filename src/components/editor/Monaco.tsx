"use client"

import type { CourseLanguage } from "@/db/schema"

import Editor from "@monaco-editor/react"

interface CodeEditorProps {
    value?: string
    defaultValue?: string
    onChange?: (value: string | undefined) => void
    readOnly?: boolean
    language?: CourseLanguage
}

export default function CodeEditor({ value, defaultValue, onChange, readOnly, language = "typescript" }: CodeEditorProps) {
    const handleEditorDidMount = (editor: any, monaco: any) => {
        if (language !== "typescript") return

        // Configure TypeScript compiler options
        monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
            target: monaco.languages.typescript.ScriptTarget.ESNext,
            allowNonTsExtensions: true,
            moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
            module: monaco.languages.typescript.ModuleKind.CommonJS,
            noEmit: true,
            esModuleInterop: true,
        });

        // Add Playwright types
        monaco.languages.typescript.typescriptDefaults.addExtraLib(
            `declare module '@playwright/test' {
                export const test: any;
                export const expect: any;
            }`,
            "file:///node_modules/@playwright/test/index.d.ts"
        );

        // Editor types only. Never inject server environment values into the browser.
        monaco.languages.typescript.typescriptDefaults.addExtraLib(
            `declare const process: {
                readonly env: Record<string, string | undefined>;
            };

            declare module 'dotenv' {
                interface DotenvConfigOptions {
                    path?: string | string[];
                    encoding?: string;
                    override?: boolean;
                    debug?: boolean;
                    quiet?: boolean;
                }
                interface DotenvConfigOutput {
                    parsed?: Record<string, string>;
                    error?: Error;
                }
                export function config(options?: DotenvConfigOptions): DotenvConfigOutput;
                const dotenv: { config: typeof config };
                export default dotenv;
            }`,
            "file:///student-environment.d.ts"
        );
    }

    return (
        <Editor
            height="100%"
            language={language}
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
    )
}
