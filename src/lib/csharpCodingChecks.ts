const header = `using Microsoft.Playwright;
using static Microsoft.Playwright.Assertions;

SetDefaultExpectTimeout(2000);
using var playwright = await Playwright.CreateAsync();
await using var browser = await playwright.Chromium.LaunchAsync();
`

const page = `await using var context = await browser.NewContextAsync();
var page = await context.NewPageAsync();
page.SetDefaultTimeout(2000);
`

const checks: Record<string, string> = {
    "csharp-junior": page + `foreach (var expected in new[] { "Saved", "Updated" })
{
    await page.SetContentAsync($"""<button data-message="{expected}" onclick="setTimeout(() => document.querySelector('output').textContent=this.dataset.message, 250)">Save</button><output role="status">Pending</output>""");
    await Solution.SaveAndVerify(page, expected);
    if (await page.GetByRole(AriaRole.Status).InnerTextAsync() != expected)
        throw new Exception("The method returned before the confirmation.");
}
`,
    "csharp-middle": page + `foreach (var eventName in new[] { "City 5K", "City 5K Junior" })
{
    await page.SetContentAsync("""
        <article aria-label="City 5K Junior"><button onclick="document.querySelector('output').textContent=this.parentElement.getAttribute('aria-label')">Reserve</button></article>
        <article aria-label="City 5K"><button onclick="document.querySelector('output').textContent=this.parentElement.getAttribute('aria-label')">Reserve</button></article>
        <output role="status"></output>
        """);
    await Solution.Reserve(page, eventName);
    await Expect(page.GetByRole(AriaRole.Status)).ToHaveTextAsync(eventName);
}
`,
    "csharp-senior": `foreach (var value in new[] { "guest-one", "guest-two" })
{
    var before = browser.Contexts.Count;
    var result = await Solution.CompareSessions(browser, "https://course.test", value);
    if (result != (value, null) || browser.Contexts.Count != before)
        throw new Exception("Session values or context cleanup do not match the contract.");
}
`,
}

export function getCSharpCodingChecks(id: string): string | null {
    const task = Object.hasOwn(checks, id) ? checks[id] : undefined
    return task ? header + task + 'Console.WriteLine("OK");\n' : null
}
