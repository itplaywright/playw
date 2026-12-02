"use client"

import { motion } from "framer-motion"
import { useLocale } from "next-intl"
import { Award, Briefcase, CheckCircle2, ExternalLink, Quote, ShieldCheck } from "lucide-react"

export default function MentorAndReviewsSection() {
    const locale = useLocale()

    const mentor = {
        name: "Олександр Коваленко",
        nameEn: "Oleksandr Kovalenko",
        role: "Lead QA Automation Architect • 7+ yrs experience",
        roleUk: "Lead QA Automation Architect • 7+ років досвіду",
        roleRu: "Lead QA Automation Architect • 7+ лет опыта",
        bio: locale === "en"
            ? "Built Playwright/TypeScript test frameworks from scratch for fintech & e-commerce products (1,200+ E2E/API tests in CI/CD). Personally reviews student Pull Requests and conducts mock technical interviews."
            : locale === "ru"
            ? "Построил с нуля тестовые фреймворки на Playwright/TypeScript для fintech и e-commerce (1200+ E2E/API тестов в CI/CD). Лично проверяет Pull Request студентов и проводит тех. интервью."
            : "Побудував з нуля тестові фреймворки на Playwright/TypeScript для fintech та e-commerce продуктів (1200+ E2E/API тестів у CI/CD). Особисто перевіряє Pull Request студентів і проводить тех. інтерв'ю.",
        linkedin: "https://www.linkedin.com",
        highlights: locale === "en"
            ? ["Playwright, TypeScript, Python, C#", "CI/CD Sharding & Docker Grids", "50+ mentored QA engineers"]
            : locale === "ru"
            ? ["Playwright, TypeScript, Python, C#", "CI/CD Шардинг и Docker", "50+ подготовленных QA-инженеров"]
            : ["Playwright, TypeScript, Python, C#", "CI/CD Шардинг та Docker", "50+ підготовлених QA-інженерів"],
    }

    const reviews = locale === "en"
        ? [
            {
                name: "Dmytro M.",
                role: "Manual QA → Middle AQA",
                text: "After 4 weeks of Jira sprint tasks and 12 rejected/fixed PRs, I stopped freezing on live coding. Passed two technical interviews using the exact fixture pattern from Level 4.",
                tag: "Base Plan",
            },
            {
                name: "Iryna K.",
                role: "Junior QA → Automation QA",
                text: "Other courses just showed videos. Here, the mentor tore apart my waitForTimeout() habits on my very first PR and forced me to rewrite locators properly. Best ROI I've had.",
                tag: "Pro Subscription",
            },
            {
                name: "Andriy S.",
                role: "QA Lead (Team of 6)",
                text: "Onboarded our manual QA team onto Playwright TypeScript in one month using the custom Jira board tasks and PR reviews.",
                tag: "B2B Team",
            },
        ]
        : locale === "ru"
        ? [
            {
                name: "Дмитрий М.",
                role: "Manual QA → Middle AQA",
                text: "После 4 недель задач в Jira и 12 доработанных PR перестал теряться на лайв-кодинге. Прошел два технических интервью, используя паттерн фикстур из 4-го уровня.",
                tag: "Тариф Base",
            },
            {
                name: "Ирина К.",
                role: "Junior QA → Automation QA",
                text: "На других курсах просто давали видео. Здесь ментор жестко развернул мой первый PR из-за waitForTimeout() и научил писать нормальные локаторы и POM.",
                tag: "Подписка Pro",
            },
            {
                name: "Андрей С.",
                role: "QA Lead (Команда 6 чел.)",
                text: "Перевели команду Manual QA на Playwright TypeScript за месяц благодаря задачам в Jira и ревью Pull Request.",
                tag: "B2B Команда",
            },
        ]
        : [
            {
                name: "Дмитро М.",
                role: "Manual QA → Middle AQA",
                text: "Після 4 тижнів задач у Jira та 12 доопрацьованих PR перестав губитися на лайв-кодингу. Пройшов дві технічні співбесіди, використовуючи патерн фікстур із 4-го рівня.",
                tag: "Курс Base",
            },
            {
                name: "Ірина К.",
                role: "Junior QA → Automation QA",
                text: "На інших курсах просто показували відео. Тут ментор завернув мій перший PR через waitForTimeout() і змусив переписати локатори та POM по-дорослому.",
                tag: "Підписка Pro",
            },
            {
                name: "Андрій С.",
                role: "QA Lead (Команда 6 осіб)",
                text: "Перевели команду Manual QA на Playwright TypeScript за місяць завдяки реальним задачам у Jira та розбору Pull Request.",
                tag: "B2B Команда",
            },
        ]

    const heading = locale === "en"
        ? "Who Reviews Your Code & Real Student Outcomes"
        : locale === "ru"
        ? "Кто проверяет ваш код и результаты выпускников"
        : "Хто перевіряє ваш код та результати студентів"

    return (
        <section className="py-20 bg-[#020617] border-b border-white/5">
            <div className="container mx-auto px-4 max-w-6xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-12"
                >
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-black uppercase tracking-wider mb-4">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {locale === "en" ? "Mentorship & Proof" : locale === "ru" ? "Менторство и отзывы" : "Менторство та відгуки"}
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                        {heading}
                    </h2>
                </motion.div>

                {/* Lead Mentor Card */}
                <div className="rounded-3xl border border-blue-500/30 bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#0B1120] p-6 sm:p-8 mb-8 shadow-2xl">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-start gap-4 sm:gap-5">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-2xl shrink-0 shadow-lg shadow-blue-600/30">
                                OK
                            </div>
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h3 className="text-xl sm:text-2xl font-black text-white">
                                        {locale === "en" ? mentor.nameEn : mentor.name}
                                    </h3>
                                    <span className="px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-black uppercase tracking-wider">
                                        Lead Mentor
                                    </span>
                                </div>
                                <p className="text-xs sm:text-sm font-bold text-blue-400 flex items-center gap-1.5">
                                    <Briefcase className="w-4 h-4 shrink-0" />
                                    <span>{locale === "en" ? mentor.role : locale === "ru" ? mentor.roleRu : mentor.roleUk}</span>
                                </p>
                                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
                                    {mentor.bio}
                                </p>
                                <div className="flex flex-wrap gap-3 pt-1">
                                    {mentor.highlights.map((h, i) => (
                                        <span key={i} className="inline-flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                            {h}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <a
                            href={mentor.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-white transition-all shrink-0 self-start md:self-center"
                        >
                            <Award className="w-4 h-4 text-blue-400" />
                            <span>LinkedIn Profile</span>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                        </a>
                    </div>
                </div>

                {/* 3 Student Reviews */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {reviews.map((rev, idx) => (
                        <div
                            key={idx}
                            className="rounded-3xl border border-white/10 bg-[#0B1120]/90 p-6 flex flex-col justify-between shadow-xl"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-4">
                                    <Quote className="w-6 h-6 text-blue-500/50" />
                                    <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300">
                                        {rev.tag}
                                    </span>
                                </div>
                                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                                    «{rev.text}»
                                </p>
                            </div>
                            <div className="pt-4 border-t border-white/10">
                                <p className="text-sm font-black text-white">{rev.name}</p>
                                <p className="text-xs font-semibold text-emerald-400">{rev.role}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
