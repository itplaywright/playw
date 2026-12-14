const checks: Record<string, string> = {
    "python-junior": [
        "from solution import save_and_verify",
        "from playwright.sync_api import sync_playwright",
        "with sync_playwright() as p:",
        "    browser = p.chromium.launch()",
        "    page = browser.new_page()",
        "    for expected in ['Saved', 'Updated']:",
        "        page.set_content('''<button onclick=\"setTimeout(()=>document.querySelector('output').value=this.dataset.value,100)\">Save</button><output role=status>Pending</output>''')",
        "        page.locator('button').evaluate('(button, value) => button.dataset.value=value', expected)",
        "        save_and_verify(page, expected)",
        "        assert page.get_by_role('status').inner_text() == expected",
    ].join("\n"),
    "python-middle": [
        "from solution import mock_catalog",
        "from playwright.sync_api import sync_playwright",
        "with sync_playwright() as p:",
        "    browser = p.chromium.launch()",
        "    page = browser.new_page()",
        "    for i, items in enumerate([[], [{'id': 42, 'name': 'Tea'}]]):",
        "        url = f'https://catalog.example.test/api/{i}'",
        "        mock_catalog(page, url, items)",
        "        response = page.goto(url, timeout=3000)",
        "        assert response.status == 200",
        "        assert response.json() == {'items': items}",
    ].join("\n"),
    "python-senior": [
        "from solution import compare_sessions",
        "from playwright.sync_api import sync_playwright",
        "with sync_playwright() as p:",
        "    browser = p.chromium.launch()",
        "    for value in ['fixture-1', 'fixture-2']:",
        "        assert compare_sessions(browser, 'https://shop.example.test/', value) == (value, None)",
        "        assert not browser.contexts",
    ].join("\n"),
}

export function getPythonCodingChecks(id: string): string | null {
    return Object.hasOwn(checks, id) ? checks[id] : null
}
