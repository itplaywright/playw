export const walkthrough = {
    typescript: {
        file: "event.spec.ts",
        command: "npm init -y\nnpm install -D @playwright/test\nnpx playwright install chromium\nnpx playwright test event.spec.ts --trace on",
        code: `import { test, expect } from "@playwright/test";

test("Two event cards open their own details", async ({ page }) => {
    const home = "https://www.premieronline.com/";
    await page.goto(home);
    const heading = page.getByRole("heading", { name: "Upcoming Events" });
    const cards = heading.locator("xpath=../following-sibling::div[1]")
        .locator('a[href^="/event/"]:visible');
    await expect(heading).toBeVisible();
    await expect(cards.nth(1), "Need two visible event cards").toBeVisible();

    const events = await cards.evaluateAll(links => links.map(link => ({
        path: new URL((link as HTMLAnchorElement).href).pathname,
        name: link.querySelector("h3")!.textContent!.trim(),
    })));
    const selected = [...new Map(events.map(event => [event.path, event])).values()].slice(0, 2);
    expect(selected, "Need two distinct event paths").toHaveLength(2);

    for (const [index, event] of selected.entries()) {
        if (index) {
            await page.goBack();
            await expect(heading).toBeVisible();
        }
        const card = cards.and(page.locator('a[href="' + event.path + '"]')).first();
        await card.click();
        await expect(page).toHaveURL(url =>
            url.hostname === "www.premieronline.com" && url.pathname === event.path);
        const title = page.getByRole("heading", { level: 1 });
        await expect(title).toBeVisible();
        await expect(title).toHaveText(event.name);
        await expect(page.getByRole("button", { name: "Event Information" })).toBeVisible();
        console.log(event.path, event.name, await title.innerText());
    }
});`,
    },
    python: {
        file: "test_event.py",
        command: "python -m pip install pytest-playwright\npython -m playwright install chromium\npython -m pytest test_event.py -s --tracing on",
        code: `from urllib.parse import urlsplit
from playwright.sync_api import Page, expect


def test_event_cards(page: Page):
    page.goto("https://www.premieronline.com/")
    heading = page.get_by_role("heading", name="Upcoming Events")
    cards = heading.locator("xpath=../following-sibling::div[1]").locator(
        'a[href^="/event/"]:visible'
    )
    expect(heading).to_be_visible()
    expect(cards.nth(1), "Need two visible event cards").to_be_visible()
    events = {}
    for card in cards.all():
        path = urlsplit(card.get_attribute("href")).path
        events.setdefault(path, card.locator("h3").inner_text().strip())
        if len(events) == 2:
            break
    assert len(events) == 2, "Need two distinct event paths"

    for index, (path, name) in enumerate(events.items()):
        if index:
            page.go_back()
            expect(heading).to_be_visible()
        cards.and_(page.locator(f'a[href="{path}"]')).first.click()
        expect(page).to_have_url(f"https://www.premieronline.com{path}")
        title = page.get_by_role("heading", level=1)
        expect(title).to_be_visible()
        expect(title).to_have_text(name)
        expect(page.get_by_role("button", name="Event Information")).to_be_visible()
        print(path, name, title.inner_text())`,
    },
    csharp: {
        file: "PremierTests.cs",
        command: "dotnet new nunit -n PremierTests\ncd PremierTests\ndotnet add package Microsoft.Playwright.NUnit\ndotnet build\npwsh bin/Debug/net10.0/playwright.ps1 install chromium\ndotnet test --filter FullyQualifiedName~EventCards",
        code: `using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.Playwright;
using Microsoft.Playwright.NUnit;
using NUnit.Framework;

public class PremierTests : PageTest
{
    [Test]
    public async Task EventCards()
    {
        const string home = "https://www.premieronline.com";
        await Page.GotoAsync(home);
        var heading = Page.GetByRole(AriaRole.Heading, new() { Name = "Upcoming Events" });
        var cards = heading.Locator("xpath=../following-sibling::div[1]")
            .Locator("a[href^='/event/']:visible");
        await Expect(heading).ToBeVisibleAsync();
        await Expect(cards.Nth(1), "Need two visible event cards").ToBeVisibleAsync();
        var events = new Dictionary<string, string>();
        foreach (var card in await cards.AllAsync())
        {
            var path = (await card.GetAttributeAsync("href"))!;
            events.TryAdd(path, (await card.Locator("h3").InnerTextAsync()).Trim());
            if (events.Count == 2) break;
        }
        Assert.That(events.Count, Is.EqualTo(2), "Need two distinct event paths");

        var first = true;
        foreach (var (path, name) in events)
        {
            if (!first)
            {
                await Page.GoBackAsync();
                await Expect(heading).ToBeVisibleAsync();
            }
            first = false;
            await cards.And(Page.Locator($"a[href='{path}']")).First.ClickAsync();
            await Expect(Page).ToHaveURLAsync(home + path);
            var title = Page.GetByRole(AriaRole.Heading, new() { Level = 1 });
            await Expect(title).ToBeVisibleAsync();
            await Expect(title).ToHaveTextAsync(name);
            await Expect(Page.GetByRole(AriaRole.Button,
                new() { Name = "Event Information" })).ToBeVisibleAsync();
            TestContext.WriteLine($"{path} | {name} | {await title.InnerTextAsync()}");
        }
    }
}`,
    },
}
