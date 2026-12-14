import type { ReactNode } from "react"
import { googleSignInEnabled } from "@/lib/auth"
import { GoogleSignInContext } from "@/components/auth/GoogleSignInButton"

export default function AuthLayout({ children }: { children: ReactNode }) {
    return <GoogleSignInContext enabled={googleSignInEnabled}>{children}</GoogleSignInContext>
}
