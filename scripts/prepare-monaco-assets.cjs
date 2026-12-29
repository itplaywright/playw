const fs = require("node:fs")
const path = require("node:path")
const root = path.resolve(__dirname, "..")
const packageRoot = path.dirname(require.resolve("monaco-editor/package.json"))
const version = require("monaco-editor/package.json").version
if (version !== "0.55.1") throw new Error("Update the Monaco asset URL and cache header before changing Monaco version")
const dest = path.join(root, "public", "vendor", "monaco", version)
const source = path.join(packageRoot, "min", "vs")
if (!fs.existsSync(path.join(source, "loader.js"))) throw new Error("Monaco AMD loader missing")
fs.mkdirSync(dest, { recursive: true })
fs.cpSync(source, path.join(dest, "vs"), { recursive: true, force: true })
for (const notice of ["LICENSE", "ThirdPartyNotices.txt"]) fs.copyFileSync(path.join(packageRoot, notice), path.join(dest, notice))
console.log("Prepared pinned Monaco 0.55.1 static assets")

// Use installed declaration files, rather than invented 'any' exports.
const modules = path.join(root, "node_modules")
const declarations = []
const notices = {}
function add(relative, virtual = relative) {
    const source = path.join(modules, relative)
    declarations.push({ filePath: "file:///node_modules/" + virtual.replaceAll("\\", "/"), content: fs.readFileSync(source, "utf8") })
}
function addTree(relative, virtual = relative) {
    for (const entry of fs.readdirSync(path.join(modules, relative), { withFileTypes: true })) {
        if (entry.isDirectory() && !/^ts5\./.test(entry.name) && entry.name !== "node_modules") addTree(relative + "/" + entry.name, virtual + "/" + entry.name)
        else if (entry.isFile() && entry.name.endsWith(".d.ts")) add(relative + "/" + entry.name, virtual + "/" + entry.name)
    }
}
for (const relative of ["@playwright/test/index.d.ts", "playwright/index.d.ts", "playwright/test.d.ts", "playwright-core/index.d.ts"]) add(relative)
for (const relative of ["playwright/types", "playwright-core/types", "@types/node", "undici-types"]) addTree(relative)
add("dotenv/lib/main.d.ts", "dotenv/index.d.ts")
addTree("student-ajv/dist", "ajv/dist")
addTree("student-ajv-formats/dist", "ajv-formats/dist")
declarations.push({ filePath: "file:///node_modules/ajv/index.d.ts", content: 'export * from "./dist/ajv"; export { default } from "./dist/ajv";' })
declarations.push({ filePath: "file:///node_modules/ajv-formats/index.d.ts", content: 'export * from "./dist/index"; export { default } from "./dist/index";' })
for (const pkg of ["@playwright/test", "playwright", "playwright-core", "@types/node", "undici-types", "dotenv", "student-ajv", "student-ajv-formats"]) {
    for (const name of ["LICENSE", "LICENSE.md", "NOTICE", "ThirdPartyNotices.txt"]) {
        const license = path.join(modules, pkg, name)
        if (fs.existsSync(license)) notices[pkg + "/" + name] = fs.readFileSync(license, "utf8")
    }
}
fs.writeFileSync(path.join(dest, "student-types-v2.json"), JSON.stringify(declarations))
fs.writeFileSync(path.join(dest, "student-types-licenses.json"), JSON.stringify(notices))
console.log("Prepared student TypeScript declaration files:", declarations.length)
