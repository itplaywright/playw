export const theoryTopics = {
    boundaries: {
        typescript: 'for (const [quantity, expected] of [[0, false], [1, true], [5, true], [6, false]] as const) {\n  test(`quantity ${quantity}`, () => {\n    expect(isValidQuantity(quantity)).toBe(expected);\n  });\n}',
        python: '@pytest.mark.parametrize("quantity, expected", [(0, False), (1, True), (5, True), (6, False)])\ndef test_quantity(quantity, expected):\n    assert is_valid_quantity(quantity) == expected',
        csharp: '[TestCase(0, false)]\n[TestCase(1, true)]\n[TestCase(5, true)]\n[TestCase(6, false)]\npublic void ChecksQuantity(int quantity, bool expected)\n{\n    Assert.That(IsValidQuantity(quantity), Is.EqualTo(expected));\n}',
    },
    locators: {
        typescript: 'await page.getByLabel("Email").fill("qa@example.com");\nawait page.getByRole("button", { name: "Send", exact: true }).click();',
        python: 'page.get_by_label("Email").fill("qa@example.com")\npage.get_by_role("button", name="Send", exact=True).click()',
        csharp: 'await Page.GetByLabel("Email").FillAsync("qa@example.com");\nawait Page.GetByRole(AriaRole.Button, new() { Name = "Send", Exact = true }).ClickAsync();',
    },
    assertions: {
        typescript: 'await expect(page.getByRole("status")).toHaveText("Thank you");',
        python: 'expect(page.get_by_role("status")).to_have_text("Thank you")',
        csharp: 'await Expect(Page.GetByRole(AriaRole.Status)).ToHaveTextAsync("Thank you");',
    },
    isolation: {
        typescript: 'test("cart starts empty", async ({ page }) => {\n  await page.goto("/cart");\n  await expect(page.getByRole("status")).toHaveText("Cart is empty");\n});',
        python: 'def test_cart_starts_empty(page):\n    page.goto("/cart")\n    expect(page.get_by_role("status")).to_have_text("Cart is empty")',
        csharp: '[Test]\npublic async Task CartStartsEmpty()\n{\n    await Page.GotoAsync("/cart");\n    await Expect(Page.GetByRole(AriaRole.Status)).ToHaveTextAsync("Cart is empty");\n}',
    },
} as const
