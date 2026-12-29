import OptionalAnalytics from "@/components/OptionalAnalytics"
import SiteAnalytics from "@/components/SiteAnalytics"
export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { siteOrigin } from "@/lib/site-url";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import DynamicHeader from "@/components/layout/DynamicHeader";
import Footer from "@/components/layout/Footer";
import SiteFooter from "@/components/layout/SiteFooter";
import { Toaster } from "sonner";
import { getPageSession, getLearner } from "@/lib/page-session";
import GlobalMentorNotification from "@/components/notifications/GlobalMentorNotification";
import { UserHeartbeat } from "@/components/UserHeartbeat";
import SupportChatWidget from "@/components/chat/SupportChatWidget";
import { InterfaceLocaleSync } from "@/components/layout/InterfaceLocaleSync";
import ImpersonationBanner from "@/components/layout/ImpersonationBanner";
import { ThemeProvider } from "@/components/theme-provider";
import { getMessages, getTranslations } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { LearningLanguageProvider } from "@/components/layout/LearningLanguageProvider";
import { Suspense } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const params = await props.params;
  const t = await getTranslations({ locale: params.locale, namespace: 'Metadata' });
  const title = t('title');
  const description = t('description');
  const image = { url: `${siteOrigin}/share.png`, width: 1200, height: 630, alt: 'QACode — Playwright Test Automation' };
  return {
    metadataBase: new URL(siteOrigin),
    title,
    description,
    openGraph: { type: 'website', siteName: 'QACode', title, description, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default async function RootLayout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const [params, session, messages] = await Promise.all([props.params, getPageSession(), getMessages()]);
  const userId = session?.user?.id;
  const learner = userId ? await getLearner(userId) : null;
  const languageLocked = learner?.role !== "admin" && Boolean(learner?.learningStartedAt);

  return (
    <html lang={params.locale} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <LearningLanguageProvider key={userId ?? "guest"} initiallyLocked={languageLocked}>
              {session?.user?.id && !(session.user as any).isImpersonating && (
                <InterfaceLocaleSync lockedLocale={languageLocked && learner?.interfaceLocale &&
                  ["uk", "en", "ru"].includes(learner.interfaceLocale) ? learner.interfaceLocale : undefined} />
              )}
              <DynamicHeader user={session?.user} />
              <main className="flex-1 flex flex-col">
                {props.children}
              </main>
              <SiteFooter>
                <Footer signedIn={Boolean(userId)} />
              </SiteFooter>
              <Toaster />
              {userId && <Suspense><GlobalMentorNotification key={userId} userId={userId} /></Suspense>}
              {session?.user && <UserHeartbeat />}
              <div data-clarity-mask="true"><SupportChatWidget user={session?.user} /></div>
              {(session?.user as any)?.isImpersonating && (
                <ImpersonationBanner studentLabel={session?.user?.name || session?.user?.email || "Student"} />
              )}
            </LearningLanguageProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
        <SiteAnalytics />
        <OptionalAnalytics guest={!session?.user} excluded={learner?.role === "admin" || Boolean(session?.user && "isImpersonating" in session.user && session.user.isImpersonating)} />
      </body>
    </html>
  );
}
