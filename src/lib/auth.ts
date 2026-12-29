import { trackConversion } from "@/lib/track-conversion"
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import { db } from "@/db"
import { accounts, sessions, users, verificationTokens, roles } from "@/db/schema"
import { and, eq, or } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { normalizedEmail } from "@/lib/auth-input"
import { cookies } from "next/headers"

export const googleSignInEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)

export const { handlers, auth: rawAuth, signIn, signOut } = NextAuth({
    trustHost: true,
    adapter: DrizzleAdapter(db, {
        usersTable: users,
        accountsTable: accounts,
        sessionsTable: sessions,
        verificationTokensTable: verificationTokens,
    }) as any,
    providers: [
        ...(googleSignInEnabled ? [Google] : []),
        GitHub({
            clientId: process.env.AUTH_GITHUB_ID,
            clientSecret: process.env.AUTH_GITHUB_SECRET,
        }),
        Credentials({
            credentials: {
                email: {},
                password: {},
            },
            authorize: async (credentials) => {
                const email = normalizedEmail(credentials.email)
                if (!email || typeof credentials.password !== "string" || !credentials.password) {
                    return null
                }

                const user = await db.query.users.findFirst({
                    where: eq(users.email, email),
                })

                if (!user?.passwordHash || user.isBlocked) {
                    return null
                }

                const isValid = await bcrypt.compare(credentials.password as string, user.passwordHash)

                if (!isValid) {
                    return null
                }

                return {
                    id: user.id,
                    email: user.email,
                    role: user.role || "user",
                    onboardingCompleted: user.onboardingCompleted ?? false,
                    learningPath: user.learningPath,
                }
            },
        }),
    ],
    callbacks: {
        async signIn({ account, profile }) {
            if (account?.provider !== "google") return true
            if (profile?.email_verified !== true || !profile.email) return false

            const [linkedUser] = await db.select({ isBlocked: users.isBlocked })
                .from(accounts)
                .innerJoin(users, eq(accounts.userId, users.id))
                .where(and(eq(accounts.provider, account.provider), eq(accounts.providerAccountId, account.providerAccountId)))
                .limit(1)
            return !linkedUser?.isBlocked
        },
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
                token.role = (user as any).role
                token.onboardingCompleted = (user as any).onboardingCompleted ?? false
                token.learningPath = (user as any).learningPath
            } else if (token.id) {
                const existingUser = await db.query.users.findFirst({
                    where: eq(users.id, token.id as string),
                    columns: { isBlocked: true, onboardingCompleted: true, learningPath: true, role: true }
                })

                if (existingUser?.isBlocked) {
                    return null // Invalidate session
                }
                if (existingUser) {
                    token.onboardingCompleted = existingUser.onboardingCompleted ?? false
                    token.learningPath = existingUser.learningPath
                    token.role = existingUser.role
                }
            }
            return token
        },
        async session({ session, token }) {
            if (session.user && token) {
                session.user.id = token.id as string
                    ; (session.user as any).role = token.role as string
                    ; (session.user as any).onboardingCompleted = token.onboardingCompleted as boolean
                    ; (session.user as any).learningPath = token.learningPath as string | null
            }
            return session
        },
    },
    events: {
        async createUser({ user }) {
            await trackConversion("sign_up", { method: "oauth" })
            try {
                // Find first role that is either marked as default or named 'Demo'
                const defaultRole = await db.query.roles.findFirst({
                    where: or(eq(roles.isDefault, true), eq(roles.name, "Demo")),
                    // Prioritize isDefault true over just 'Demo' name
                    orderBy: (roles, { desc }) => [desc(roles.isDefault)]
                })

                if (defaultRole && user.id) {
                    await db.update(users)
                        .set({ dynamicRoleId: defaultRole.id })
                        .where(eq(users.id, user.id))
                }
            } catch (error) {
                console.error("Error setting default role for new user:", error)
            }
        }
    },
    session: {
        strategy: "jwt",
    },
    pages: {
        signIn: "/login",
        error: "/login",
    },
})

export async function auth() {
    const session = await rawAuth()
    if (!session?.user || (session.user as any).role !== "admin") {
        return session
    }

    try {
        const cookieStore = await cookies()
        const targetId = cookieStore.get("impersonate_user_id")?.value
        if (!targetId || targetId === session.user.id) {
            return session
        }

        const targetUser = await db.query.users.findFirst({
            where: eq(users.id, targetId),
            columns: {
                id: true,
                name: true,
                email: true,
                role: true,
                onboardingCompleted: true,
                learningPath: true,
            }
        })

        if (!targetUser) {
            return session
        }

        return {
            ...session,
            user: {
                ...session.user,
                id: targetUser.id,
                name: targetUser.name,
                email: targetUser.email,
                role: targetUser.role || "user",
                onboardingCompleted: targetUser.onboardingCompleted ?? false,
                learningPath: targetUser.learningPath,
                isImpersonating: true,
                realAdminId: session.user.id,
                realAdminEmail: session.user.email,
            }
        }
    } catch {
        return session
    }
}
