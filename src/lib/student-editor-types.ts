import { MONACO_ASSET_ROOT } from "@/lib/monaco-assets"

type Monaco = typeof import("monaco-editor")
// Monaco 0.55 AMD still exposes this API at runtime, although its ESM type namespace is deprecated.
type TypeScriptRuntime = {
    ScriptTarget: { ESNext: number };
    ModuleResolutionKind: { NodeJs: number };
    ModuleKind: { CommonJS: number };
    typescriptDefaults: {
        setCompilerOptions(options: Record<string, unknown>): void;
        getDiagnosticsOptions(): Record<string, unknown>;
        setDiagnosticsOptions(options: Record<string, unknown>): void;
        setExtraLibs(libs: { filePath: string; content: string }[]): void;
    };
}
let initialization: Promise<void> | null = null

// Load official types once, from the same origin, asynchronously after the editor appears.
export function configureStudentTypeScript(monaco: Monaco): Promise<void> {
    if (initialization) return initialization
    const ts = (monaco.languages as unknown as { typescript: TypeScriptRuntime }).typescript
    const defaults = ts.typescriptDefaults
    defaults.setCompilerOptions({
        target: ts.ScriptTarget.ESNext,
        allowNonTsExtensions: true,
        moduleResolution: ts.ModuleResolutionKind.NodeJs,
        module: ts.ModuleKind.CommonJS,
        noEmit: true,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
        skipLibCheck: true,
    })
    const previous = defaults.getDiagnosticsOptions()
    // Avoid transient missing-module errors while the actual declarations are fetched.
    defaults.setDiagnosticsOptions({ ...previous, noSemanticValidation: true, noSyntaxValidation: false })
    initialization = fetch(MONACO_ASSET_ROOT + "/student-types-v2.json")
        .then(response => {
            if (!response.ok) throw new Error("Student type definitions: HTTP " + response.status)
            return response.json()
        })
        .then((libs: { filePath: string; content: string }[]) => {
            defaults.setExtraLibs(libs)
        })
        .catch(error => {
            initialization = null
            throw error
        })
        .finally(() => defaults.setDiagnosticsOptions({ ...previous, noSemanticValidation: false, noSyntaxValidation: false }))
    return initialization
}
