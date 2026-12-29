import assert from "node:assert/strict"
import { runIsolatedTypescript } from "../src/lib/typescript-runner"

async function main() {
    const snapshot = process.env.TYPESCRIPT_DEMO_RUNNER_SNAPSHOT_ID
    delete process.env.TYPESCRIPT_DEMO_RUNNER_SNAPSHOT_ID
    assert.equal((await runIsolatedTypescript("console.log(42)", "script")).outcome, "unavailable")
    console.log("Missing snapshot refused")
    assert.ok(snapshot, "Configure TYPESCRIPT_DEMO_RUNNER_SNAPSHOT_ID for integration checks")
    process.env.TYPESCRIPT_DEMO_RUNNER_SNAPSHOT_ID = snapshot
    process.env.RUNNER_ISOLATION_CANARY = "server-only"
    const result = await runIsolatedTypescript(`
        if (process.env.RUNNER_ISOLATION_CANARY) throw Error("Unexpected host environment")
        require("node:fs").writeFileSync("marker.txt", "first run")
        console.log(6 * 7)
    `, "script")
    assert.equal(result.outcome, "passed")
    assert.equal(result.output, "42")
    const next = await runIsolatedTypescript(`
        if (require("node:fs").existsSync("marker.txt")) throw Error("Shared filesystem")
    `, "script")
    assert.equal(next.outcome, "passed")
    console.log("Script, environment and filesystem isolation passed")
    assert.equal((await runIsolatedTypescript("throw Error('expected')", "script")).outcome, "failed")
    assert.equal((await runIsolatedTypescript("setTimeout(() => {}, 6000)", "script")).outcome, "failed")
    const verbose = await runIsolatedTypescript("console.log('a'.repeat(25000))", "script")
    assert.equal(verbose.output?.length, 16384)
    console.log("Failure, timeout and output cap passed")
    const browser = await runIsolatedTypescript(`
        import { test, expect } from "@playwright/test"
        test("offline", async ({ page }) => {
            await page.setContent("<h1>OK</h1>")
            await expect(page.locator("h1")).toHaveText("OK")
        })
    `, "playwright")
    assert.equal(browser.outcome, "passed", browser.output)
    console.log("Offline Playwright passed")
}
main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
})
