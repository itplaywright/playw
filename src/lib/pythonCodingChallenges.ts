import type { CodingChallenge } from "./codingChallengesBank"

type Text = [en: string, ru: string, uk: string]
function challenge(level: CodingChallenge["level"], title: Text, goal: Text, steps: Text[], hint: Text, starterCode: string, solutionCode: string): CodingChallenge {
    return {
        id: "python-" + level, level, category: "Python · Playwright", timeLimitMinutes: 15,
        titleEn: title[0], titleRu: title[1], titleUk: title[2],
        goalEn: goal[0], goalRu: goal[1], goalUk: goal[2],
        instructionsEn: steps.map(step => step[0]), instructionsRu: steps.map(step => step[1]), instructionsUk: steps.map(step => step[2]),
        hintsEn: [hint[0]], hintsRu: [hint[1]], hintsUk: [hint[2]], starterCode, solutionCode,
    }
}

export const PYTHON_CODING_CHALLENGES = [
    challenge("junior", ["Verify a delayed save", "Проверка сохранения с задержкой", "Перевірка збереження із затримкою"],
        ["Click Save and wait for the expected status text.", "Нажмите Save и дождитесь переданного текста статуса.", "Натисніть Save й дочекайтеся переданого тексту статусу."],
        [["Find Save by its accessible role.", "Найдите Save по роли и имени.", "Знайдіть Save за роллю й назвою."], ["Assert the status using Playwright's retrying assertion.", "Проверьте статус с ожиданием через Playwright.", "Перевірте статус з очікуванням через Playwright."]],
        ["Use expect on the status locator.", "Передайте локатор статуса в expect.", "Передайте локатор статусу в expect."],
        "from playwright.sync_api import expect\n\ndef save_and_verify(page, expected):\n    # TODO 1: Click the named Save button.\n    # TODO 2: Wait for the requested status text.\n    pass\n",
        "from playwright.sync_api import expect\n\ndef save_and_verify(page, expected):\n    page.get_by_role('button', name='Save', exact=True).click()\n    expect(page.get_by_role('status')).to_have_text(expected)\n"),
    challenge("middle", ["Mock a catalog response", "Подмена ответа каталога", "Підміна відповіді каталогу"],
        ["Register a mock for the supplied URL that returns the supplied items in a JSON object.", "Зарегистрируйте подмену переданного URL. Ответ должен содержать переданные товары в JSON.", "Зареєструйте підміну переданого URL. Відповідь має містити передані товари в JSON."],
        [["Intercept only the supplied URL.", "Перехватывайте только переданный URL.", "Перехоплюйте лише переданий URL."], ["Return status 200 and a JSON object with the items key.", "Верните 200 и JSON-объект с ключом items.", "Поверніть 200 і JSON-об’єкт із ключем items."]],
        ["route.fulfill accepts a JSON payload.", "route.fulfill принимает параметр json.", "route.fulfill приймає параметр json."],
        "def mock_catalog(page, url, items):\n    # TODO 1: Register a route for url.\n    # TODO 2: Fulfil with status 200 and an items array.\n    pass\n",
        "def mock_catalog(page, url, items):\n    page.route(url, lambda route: route.fulfill(status=200, json={'items': items}))\n"),
    challenge("senior", ["Isolate browser sessions", "Изоляция сессий браузера", "Ізоляція сесій браузера"],
        ["Use two isolated contexts to set and read a fixture cookie. Return both values and release the contexts.", "Используйте два изолированных контекста для записи и чтения тестовой cookie. Верните оба значения и закройте контексты.", "Використайте два ізольовані контексти для запису й читання тестової cookie. Поверніть обидва значення й закрийте контексти."],
        [["Create two independent browser contexts.", "Создайте два независимых контекста браузера.", "Створіть два незалежні контексти браузера."], ["Set the session cookie in the first context only. Return (first value, second value), using None for a missing cookie.", "Установите cookie session только в первом контексте. Верните пару значений, используя None при отсутствии cookie.", "Установіть cookie session лише в першому контексті. Поверніть пару значень, використовуючи None за відсутності cookie."]],
        ["Use context managers and read cookies scoped to the URL.", "Используйте контекстные менеджеры и читайте cookies для нужного URL.", "Використайте контекстні менеджери й читайте cookies для потрібного URL."],
        "def compare_sessions(browser, url, value):\n    # TODO 1: Create two isolated contexts.\n    # TODO 2: Set the cookie in only one context and compare both.\n    # TODO 3: Ensure both contexts are closed.\n    pass\n",
        "def compare_sessions(browser, url, value):\n    with browser.new_context() as first, browser.new_context() as second:\n        first.add_cookies([{'name': 'session', 'value': value, 'url': url}])\n        def read(context):\n            return next((cookie['value'] for cookie in context.cookies(url) if cookie['name'] == 'session'), None)\n        return read(first), read(second)\n"),
]
