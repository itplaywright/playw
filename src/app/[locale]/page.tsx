import { getTranslations } from "next-intl/server"
import { Suspense } from "react"
import { publicMetadata, websiteSchema } from "@/lib/seo"
import { getPageSession } from "@/lib/page-session"
import { redirect } from "next/navigation"
import { db } from "@/db"
import { settings, customBlocks } from "@/db/schema"
import { eq, and, asc, inArray } from "drizzle-orm"
import ReactMarkdown from "react-markdown"

import Hero from "@/components/landing/Hero"
import BrutalValueSection from "@/components/landing/BrutalValueSection"
import SeniorCodeShowcase from "@/components/landing/SeniorCodeShowcase"
import LanguagesBlocks from "@/components/landing/LanguagesBlocks"
import TargetAudience from "@/components/landing/TargetAudience"
import HowItWorks from "@/components/landing/HowItWorks"
import Skills from "@/components/landing/Skills"
import Curriculum from "@/components/landing/Curriculum"
import DashboardPreview from "@/components/landing/DashboardPreview"
import WhyPlaywright from "@/components/landing/WhyPlaywright"
import Comparison from "@/components/landing/Comparison"
import PricingPreview from "@/components/landing/PricingPreview"
import FAQ from "@/components/landing/FAQ"
import CallToAction from "@/components/landing/CallToAction"
import Setup from "@/components/landing/Setup"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params
    const t = await getTranslations({ locale, namespace: "Metadata" })
    return publicMetadata(locale, "", t("title"), t("description"))
}

export default async function Home(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;
  const session = await getPageSession()

  if (session?.user) {
    redirect("/dashboard")
  }

  const metadata = await getTranslations({ locale: params.locale, namespace: "Metadata" })

  return (
    <main className="min-h-screen bg-[#020617] text-white selection:bg-blue-500/30 overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: websiteSchema(params.locale, metadata("description")) }} />
      <Hero />
      <BrutalValueSection />
      <SeniorCodeShowcase />
      <Suspense fallback={<div aria-hidden="true" className="min-h-[24rem]" />}>
        <LandingSections locale={params.locale} />
      </Suspense>
    </main>
  )
}

async function LandingSections({ locale }: { locale: string }) {
  // Load landing page settings
  const allSettings = await db.select({ key: settings.key, value: settings.value }).from(settings).where(inArray(settings.key, [
    "landing_languages", "landing_audience", "landing_how_it_works", "landing_setup", "landing_skills",
    "landing_curriculum", "landing_dashboard", "landing_why_playwright", "landing_cta", "landing_faq"
  ]))
  const config = allSettings.reduce((acc, item) => {
    acc[item.key] = item.value
    return acc
  }, {} as Record<string, string | null>)

  // Helper to check if a block should be visible (default to true)
  const isVisible = (key: string) => config[key] !== "false"

  // Fetch custom blocks
  const customBlocksData = await db.select()
      .from(customBlocks)
      .where(and(eq(customBlocks.isVisible, true), eq(customBlocks.locale, locale)))
      .orderBy(asc(customBlocks.order))

  return (
    <>
      {isVisible("landing_languages") && <LanguagesBlocks />}
      {isVisible("landing_audience") && <TargetAudience />}
      {isVisible("landing_how_it_works") && <HowItWorks />}
      {isVisible("landing_setup") && <Setup />}
      {isVisible("landing_skills") && <Skills />}
      {isVisible("landing_curriculum") && <Curriculum />}
      {isVisible("landing_dashboard") && <DashboardPreview />}
      {isVisible("landing_why_playwright") && <WhyPlaywright />}
      <Comparison />
      <PricingPreview />
      
      {/* Custom Blocks rendered here before CTA */}
      {customBlocksData.map(block => (
        <section key={block.id} className="py-24 bg-background border-t border-white/5">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="prose prose-invert prose-lg prose-blue max-w-none prose-headings:font-bold prose-a:text-blue-500">
                    <ReactMarkdown>{block.content}</ReactMarkdown>
                </div>
            </div>
        </section>
      ))}

      {isVisible("landing_cta") && <CallToAction />}
      {isVisible("landing_faq") && <FAQ />}
    </>
  )
}
