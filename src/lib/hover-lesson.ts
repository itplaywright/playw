export const HOVER_LESSON_ID = 105

const copy = {
    uk: {
        title: "Hover: відкриття меню профілю",
        theory: "Метод `hover()` переміщує вказівник на елемент. У цьому уроці наведення на аватар відкриває меню профілю через CSS. Якщо після наведення меню залишається прихованим, перевірка видимості має впасти.",
        setup: "Стартовий код завантажує локальну HTML-сторінку та створює локатори `userAvatar` і `profileDropdown`. Пункт `Settings` — посилання всередині `profileDropdown`. Для пошуку від цього контейнера використайте `getByRole('link', { name: 'Settings' })`.",
        steps: ["Наведіть вказівник на userAvatar через hover().", "Перевірте видимість profileDropdown через toBeVisible().", "Знайдіть посилання Settings усередині profileDropdown і перевірте, що воно видиме."],
    },
    ru: {
        title: "Hover: открытие меню профиля",
        theory: "Метод `hover()` перемещает указатель на элемент. В этом уроке наведение на аватар открывает меню профиля через CSS. Если после наведения меню остаётся скрытым, проверка видимости должна упасть.",
        setup: "Стартовый код загружает локальную HTML-страницу и создаёт локаторы `userAvatar` и `profileDropdown`. Пункт `Settings` — ссылка внутри `profileDropdown`. Для поиска от этого контейнера используйте `getByRole('link', { name: 'Settings' })`.",
        steps: ["Наведите указатель на userAvatar через hover().", "Проверьте видимость profileDropdown через toBeVisible().", "Найдите ссылку Settings внутри profileDropdown и проверьте, что она видна."],
    },
    en: {
        title: "Hover: opening a profile menu",
        theory: "`hover()` moves the pointer over an element. In this lesson, CSS reveals the profile menu when the pointer moves over the avatar. A visibility assertion should fail if the menu stays hidden after hovering.",
        setup: "The starter loads a local HTML page and provides the `userAvatar` and `profileDropdown` locators. `Settings` is a link inside `profileDropdown`. Use `getByRole('link', { name: 'Settings' })` scoped to that container.",
        steps: ["Move the pointer over userAvatar with hover().", "Assert that profileDropdown is visible using toBeVisible().", "Find the Settings link inside profileDropdown and assert that it is visible."],
    },
}

export function getHoverLesson(locale: string) {
    const language = locale === "ru" || locale === "en" ? locale : "uk"
    const { title, theory, setup, steps } = copy[language]
    const description = [
        "## " + title,
        theory,
        setup,
        "### " + (language === "en" ? "Task" : language === "ru" ? "Задание" : "Завдання"),
        steps.map((step, index) => `${index + 1}. ${step}`).join("\n"),
    ].join("\n\n")
    const initialCode = [
        "import { test, expect } from '@playwright/test';",
        "",
        "test('profile menu on hover', async ({ page }) => {",
        "  await page.setContent(`",
        "    <style>",
        "      #profile-dropdown { display: none; }",
        "      #profile:hover #profile-dropdown { display: block; }",
        "    </style>",
        "    <div id=\"profile\">",
        "      <button type=\"button\" data-testid=\"user-avatar\">Profile</button>",
        "      <nav id=\"profile-dropdown\">",
        "        <a href=\"#settings\">Settings</a>",
        "      </nav>",
        "    </div>",
        "  `);",
        "",
        "  const userAvatar = page.getByTestId('user-avatar');",
        "  const profileDropdown = page.locator('#profile-dropdown');",
        "",
        ...steps.map((step, index) => `  // TODO: ${index + 1}. ${step}`),
        "});",
    ].join("\n")
    return { description, initialCode }
}
