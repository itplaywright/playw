"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { useLocale } from "next-intl"
import { KeyRound, Network, Layers, Cpu, CheckCircle2, ArrowRight, Terminal } from "lucide-react"

export default function SeniorCodeShowcase() {
    const locale = useLocale()
    const [activeIdx, setActiveIdx] = useState(0)

    const patterns = [
        {
            id: "auth",
            icon: KeyRound,
            title: locale === "en" ? "API Auth + StorageState Reuse" : locale === "ru" ? "API Авторизация (StorageState)" : "API Авторизація (StorageState)",
            subtitle: locale === "en"
                ? "Authenticate once via API setup project and reuse auth cookies across parallel workers without UI login."
                : locale === "ru"
                ? "Авторизуйся 1 раз через API setup-проект и переиспользуй cookies сессии во всех параллельных воркерах без UI-логина."
                : "Авторизуйся 1 раз через API setup-проєкт і перевикористовуй cookies сесії в усіх паралельних воркерах без UI-логіну.",
            file: "auth.setup.ts",
            checks: [
                locale === "en" ? "Zero UI login overhead per test" : locale === "ru" ? "Никакого UI-логина в каждом тесте" : "Жодного UI-логіну перед кожним тестом",
                locale === "en" ? "Role-based states (user.json / admin.json)" : locale === "ru" ? "Изолированные сессии под разные роли" : "Ізольовані сесії під різні ролі",
                locale === "en" ? "Worker-scoped automatic token refresh" : locale === "ru" ? "Автообновление токена на уровне воркера" : "Автооновлення токена на рівні воркера",
            ],
            code: `import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/student.json';

setup('authenticate via API & persist auth cookies', async ({ request }) => {
  const response = await request.post('/api/auth/callback/credentials', {
    form: {
      email: process.env.TEST_USER_EMAIL!,
      password: process.env.TEST_USER_PASSWORD!,
    },
  });

  expect(response.ok()).toBeTruthy();

  // Persist auth cookies from APIRequestContext (use context.storageState() for localStorage)
  await request.storageState({ path: authFile });
});`,
        },
        {
            id: "network",
            icon: Network,
            title: locale === "en" ? "Deterministic Network & HAR" : locale === "ru" ? "Перехват сети и HAR Replay" : "Перехоплення мережі та HAR",
            subtitle: locale === "en"
                ? "Intercept GraphQL/REST payloads, simulate latency or 500 errors, and assert exact outgoing requests."
                : locale === "ru"
                ? "Подменяй ответы REST/GraphQL, эмулируй 500 ошибки и проверяй исходящий payload без бэкенда."
                : "Підміняй відповіді REST/GraphQL, емулюй 500 помилки та перевіряй вихідний payload без бекенду.",
            file: "order-interception.spec.ts",
            checks: [
                locale === "en" ? "Schema validation of outgoing JSON" : locale === "ru" ? "Валидация схемы исходящего JSON" : "Валідація схеми вихідного JSON",
                locale === "en" ? "Deterministic 429 / 503 edge-case testing" : locale === "ru" ? "Тестирование 429 / 503 edge-кейсов" : "Тестування 429 / 503 edge-кейсів",
                locale === "en" ? "Zero dependency on flaky third-party APIs" : locale === "ru" ? "Ноль зависимости от нестабильных API" : "Нуль залежності від сторонніх API",
            ],
            code: `test('validates checkout payload & handles rate-limit', async ({ page }) => {
  let capturedBody: Record<string, unknown> | null = null;

  await page.route('**/api/v2/checkout', async (route) => {
    const req = route.request();
    capturedBody = req.postDataJSON();

    // Simulate 429 Too Many Requests on first attempt
    return route.fulfill({
      status: 429,
      headers: { 'Retry-After': '1' },
      json: { code: 'RATE_LIMITED', retryable: true },
    });
  });

  await page.getByRole('button', { name: 'Complete Order' }).click();
  await expect(page.getByRole('alert')).toContainText('Retrying automatically');
  expect(capturedBody).toMatchObject({ currency: 'UAH', promoApplied: true });
});`,
        },
        {
            id: "com",
            icon: Layers,
            title: locale === "en" ? "Component Object & Generics" : locale === "ru" ? "Component Object & TypeScript" : "Component Object & TypeScript",
            subtitle: locale === "en"
                ? "Compose reusable UI widgets (DataTable, Modal, Toast) with scoped locators and strict TS contracts."
                : locale === "ru"
                ? "Проектируй переиспользуемые виджеты (DataTable, Modal, Toast) со строгой типизацией и scope-локаторами."
                : "Проєктуй перевикористовувані віджети (DataTable, Modal, Toast) зі строгою типізацією та scope-локаторами.",
            file: "DataTableComponent.ts",
            checks: [
                locale === "en" ? "Strict Locator scoping (this.root.getByRole)" : locale === "ru" ? "Строгий скоупинг локаторов внутри компонента" : "Строгий скоупінг локаторів всередині компонента",
                locale === "en" ? "Fluent assertions & test.step tracing" : locale === "ru" ? "Читаемые отчёты через test.step()" : "Читабельні звіти через test.step()",
                locale === "en" ? "Zero duplicate selectors across 200+ specs" : locale === "ru" ? "Ноль дублирования селекторов в 200+ тестах" : "Нуль дублювання селекторів у 200+ тестах",
            ],
            code: `export class DataTableComponent<T extends Record<string, string>> {
  constructor(private readonly root: Locator) {}

  rowByText(text: string): Locator {
    return this.root.getByRole('row').filter({ hasText: text });
  }

  async assertRowValues(key: string, expected: Partial<T>): Promise<void> {
    await test.step(\`Verify table row [\${key}]\`, async () => {
      const row = this.rowByText(key);
      await expect(row).toBeVisible();
      for (const value of Object.values(expected)) {
        await expect(row).toContainText(value);
      }
    });
  }
}`,
        },
        {
            id: "cicd",
            icon: Cpu,
            title: locale === "en" ? "CI/CD Sharding & Artifacts" : locale === "ru" ? "CI/CD Шардинг и Trace Viewer" : "CI/CD Шардинг та Trace Viewer",
            subtitle: locale === "en"
                ? "Run 500+ E2E tests in under 3 minutes using GitHub Actions matrix sharding, blob reports, and trace artifacts."
                : locale === "ru"
                ? "Запускай 500+ тестов за <3 минуты через GitHub Actions matrix sharding, blob-отчёты и Trace Viewer."
                : "Запускай 500+ тестів за <3 хвилини через GitHub Actions matrix sharding, blob-звіти та Trace Viewer.",
            file: "playwright-ci.yml",
            checks: [
                locale === "en" ? "4x-8x faster pipelines via --shard=i/N" : locale === "ru" ? "Ускорение CI в 4–8 раз через --shard" : "Прискорення CI у 4–8 разів через --shard",
                locale === "en" ? "Merged HTML + Trace Viewer on failure" : locale === "ru" ? "Автосборка единого HTML + Trace отчёта" : "Автозбірка єдиного HTML + Trace звіту",
                locale === "en" ? "Flaky test quarantine & retry budget" : locale === "ru" ? "Контроль flaky-тестов и лимит ретраев" : "Контроль flaky-тестів та ліміт ретраїв",
            ],
            code: `jobs:
  e2e-tests:
    strategy:
      fail-fast: false
      matrix:
        shardIndex: [1, 2, 3, 4]
        shardTotal: [4]
    steps:
      - uses: actions/checkout@v4
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --shard=\${{ matrix.shardIndex }}/\${{ matrix.shardTotal }}
        env:
          CI: true
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: blob-report-\${{ matrix.shardIndex }}
          path: blob-report/`,
        },
    ]

    const current = patterns[activeIdx]

    const sectionTitle = locale === "en"
        ? "Senior Engineering Code — Not Tutorial Toy Examples"
        : locale === "ru"
        ? "Код уровня Senior AQA — а не примитивные примеры из учебников"
        : "Код рівня Senior AQA — а не примітивні приклади з підручників"

    const sectionSub = locale === "en"
        ? "Every module pushes you to build scalable test frameworks that pass strict Lead QA code reviews."
        : locale === "ru"
        ? "На платформе ты пишешь реальную архитектуру, которую проверяют на технических собеседованиях и в продакшене."
        : "На платформі ти пишеш реальну архітектуру, яку вимагають на технічних співбесідах та в production-командах."

    return (
        <section id="code-standards" className="py-20 bg-[#020617] border-b border-white/5 relative overflow-hidden">
            <div className="container mx-auto px-4 max-w-7xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center max-w-3xl mx-auto mb-12"
                >
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[11px] font-black uppercase tracking-wider mb-4">
                        <Terminal className="w-3.5 h-3.5" />
                        Production Standards
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
                        {sectionTitle}
                    </h2>
                    <p className="text-slate-400 text-sm sm:text-base lg:text-lg">
                        {sectionSub}
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Left Pattern Selector */}
                    <div className="lg:col-span-5 flex flex-col gap-3">
                        {patterns.map((item, idx) => {
                            const Icon = item.icon
                            const isActive = idx === activeIdx
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setActiveIdx(idx)}
                                    className={`text-left p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                                        isActive
                                            ? "bg-blue-600/15 border-blue-500/50 shadow-lg shadow-blue-950/40"
                                            : "bg-[#0B1120]/80 border-white/10 hover:border-white/25"
                                    }`}
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                        isActive ? "bg-blue-600 text-white" : "bg-white/5 text-slate-400"
                                    }`}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="font-black text-white text-sm sm:text-base mb-1">{item.title}</h3>
                                        <p className="text-xs text-slate-400 leading-relaxed">{item.subtitle}</p>
                                    </div>
                                </button>
                            )
                        })}
                    </div>

                    {/* Right Code + Review Checklist */}
                    <div className="lg:col-span-7 rounded-3xl border border-white/15 bg-[#0B1120]/95 overflow-hidden flex flex-col shadow-2xl min-w-0">
                        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-white/10 bg-white/[0.03]">
                            <span className="font-mono text-xs font-bold text-blue-400">{current.file}</span>
                            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                                Senior Standard
                            </span>
                        </div>

                        <div className="p-4 sm:p-5 bg-[#030712]/90 font-mono text-[11px] sm:text-xs leading-relaxed overflow-x-auto flex-1">
                            <pre className="text-slate-200">
                                <code>{current.code}</code>
                            </pre>
                        </div>

                        <div className="p-4 sm:p-5 border-t border-white/10 bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1.5">
                                {current.checks.map((c, i) => (
                                    <div key={i} className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                        <span>{c}</span>
                                    </div>
                                ))}
                            </div>
                            <Link
                                href="/register"
                                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-wider transition-all shrink-0 shadow-md shadow-blue-600/25"
                            >
                                <span>{locale === "en" ? "Practice Now" : locale === "ru" ? "Практиковать" : "Практикувати"}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
