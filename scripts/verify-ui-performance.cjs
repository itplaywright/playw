/* Controlled lab measurement, not Vercel Speed Insights/real-user score.
   Optional: set ITPLATFORM_QA_STATE to a Playwright storageState for a dedicated QA account. */
const { chromium } = require("playwright")
const fs = require("node:fs")
const root = process.env.ITPLATFORM_URL || "https://itplatform-three.vercel.app"
const state = process.env.ITPLATFORM_QA_STATE || "scratch/launch-qa-state.json"
const routes = [
    ["Home", "/en", "h1", false],
    ["Pricing", "/en/pricing", "h1", false],
    ...(fs.existsSync(state) ? [
        ["Dashboard", "/en/dashboard", 'a[href*="/tasks/1025"]', true],
        ["Demo task 1025", "/en/tasks/1025", ".monaco-editor .view-lines", true],
        ["Paid task 186", "/en/tasks/186", ".monaco-editor .view-lines", true],
    ] : []),
]
async function main() {
    const browser = await chromium.launch({ headless: true })
    try {
        for (const [name, path, selector, auth] of routes) {
            const context = await browser.newContext({ viewport: { width: 1365, height: 900 }, ...(auth ? { storageState: state } : {}) })
            const page = await context.newPage()
            const cdnRequests = [], localMonaco = []
            page.on("request", r => {
                const url = new URL(r.url())
                if (url.hostname === "cdn.jsdelivr.net" && url.pathname.includes("monaco-editor")) cdnRequests.push(url.pathname)
                if (url.origin === new URL(root).origin && url.pathname.includes("/vendor/monaco/")) localMonaco.push(url.pathname)
            })
            try {
                await page.addInitScript(() => {
                    window.__auditPerf = { lcp: 0, cls: 0 }
                    try {
                        new PerformanceObserver(list => { for (const e of list.getEntries()) window.__auditPerf.lcp = e.startTime }).observe({type:"largest-contentful-paint",buffered:true})
                        new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__auditPerf.cls += e.value }).observe({type:"layout-shift",buffered:true})
                    } catch {}
                })
                await page.route("**/_vercel/speed-insights/**", r => r.request().method() === "POST" ? r.fulfill({ status:204, body:"" }) : r.continue())
                const started = Date.now()
                await page.goto(root + path, { waitUntil:"commit", timeout:30000 })
                const commit = Date.now()-started
                let ready = null
                try { await page.locator(selector).first().waitFor({state:"visible",timeout:25000}); ready=Date.now()-started } catch {}
                await page.waitForTimeout(2500)
                const measurements = await page.evaluate(() => {
                    const nav = performance.getEntriesByType("navigation")[0]
                    return {
                        ttfb: Math.round(nav?.responseStart || 0),
                        dom: Math.round(nav?.domContentLoadedEventEnd || 0),
                        fcp: Math.round(performance.getEntriesByType("paint").find(e=>e.name==="first-contentful-paint")?.startTime || 0),
                        lcp: Math.round(window.__auditPerf?.lcp || 0),
                        cls: Number((window.__auditPerf?.cls || 0).toFixed(3)),
                    }
                })
                console.log(JSON.stringify({ name, path: new URL(page.url()).pathname, commit, ready, ...measurements, localMonaco:localMonaco.length, cdnMonaco:cdnRequests.length }))
                if (ready === null || ((name.includes("task")) && (!localMonaco.length || cdnRequests.length))) process.exitCode=1
            } catch (e) {
                console.log(JSON.stringify({name,error:e.message.slice(0,180)}))
                process.exitCode=1
            } finally { await context.close() }
        }
    } finally { await browser.close() }
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
