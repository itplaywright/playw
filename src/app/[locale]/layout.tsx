import OptionalAnalytics from "@/components/OptionalAnalytics"
import SiteAnalytics from "@/components/SiteAnalytics"
export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import DynamicHeader from "@/components/layout/DynamicHeader";
import Footer from "@/components/layout/Footer";
import SiteFooter from "@/components/layout/SiteFooter";
import { Toaster } from "sonner";
import { auth } from "@/lib/auth";
import GlobalMentorNotification from "@/components/notifications/GlobalMentorNotification";
import { UserHeartbeat } from "@/components/UserHeartbeat";
import SupportChatWidget from "@/components/chat/SupportChatWidget";
import { InterfaceLocaleSync } from "@/components/layout/InterfaceLocaleSync";
import ImpersonationBanner from "@/components/layout/ImpersonationBanner";
import { ThemeProvider } from "@/components/theme-provider";
import { getMessages, getTranslations } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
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
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function RootLayout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const params = await props.params;
  const session = await auth();
  const messages = await getMessages();
  const userId = session?.user?.id;
  const learner = userId ? await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { role: true, learningStartedAt: true, interfaceLocale: true },
  }) : null;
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
