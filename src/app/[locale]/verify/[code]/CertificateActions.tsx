"use client"

import { useState } from "react"
import { Share2, Printer, Check, Copy, ArrowRight, Lock } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"

interface Props {
    certNumber: string
    linkedInUrl: string
    isSample?: boolean
}

export function CertificateActions({ certNumber, linkedInUrl, isSample = false }: Props) {
    const t = useTranslations("Verify")
    const [copied, setCopied] = useState(false)

    const handleCopy = () => {
        if (typeof window !== "undefined") {
            navigator.clipboard.writeText(window.location.href)
            setCopied(true)
            setTimeout(() => setCopied(false), 2500)
        }
    }

    const handlePrint = () => {
        if (typeof window !== "undefined") {
            window.print()
        }
    }

    return (
        <div className="print:hidden flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start">
                {/* LinkedIn Add Button */}
                {isSample ? (
                    <span
                        title="Доступно для реального сертифіката"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2]/40 text-white/60 text-xs font-bold cursor-not-allowed border border-white/10"
                    >
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t("addToLinkedIn")}</span>
                    </span>
                ) : (
                    <a
                        href={linkedInUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-bold transition-all shadow-md shadow-[#0A66C2]/20"
                    >
                        <Share2 className="w-4 h-4" />
                        <span>{t("addToLinkedIn")}</span>
                    </a>
                )}

                {/* Print / Save PDF */}
                <button
                    type="button"
                    disabled={isSample}
                    onClick={handlePrint}
                    title={isSample ? "Доступно для реального сертифіката" : undefined}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border border-white/10 ${
                        isSample
                            ? "bg-white/5 text-white/40 cursor-not-allowed"
                            : "bg-white/10 hover:bg-white/15 text-white"
                    }`}
                >
                    {isSample ? <Lock className="w-3.5 h-3.5" /> : <Printer className="w-4 h-4" />}
                    <span>{t("printSavePdf")}</span>
                </button>

                {/* Copy Link */}
                <button
                    type="button"
                    disabled={isSample}
                    onClick={handleCopy}
                    title={isSample ? "Доступно для реального сертифіката" : undefined}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border border-white/10 ${
                        isSample
                            ? "bg-white/5 text-white/40 cursor-not-allowed"
                            : "bg-white/10 hover:bg-white/15 text-white"
                    }`}
                >
                    {isSample ? <Lock className="w-3.5 h-3.5" /> : copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? t("copied") : t("copyLink")}</span>
                </button>
            </div>

            {/* Inbound Lead generation for viewers / recruiters */}
            <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
            >
                <span>{t("getCertifiedYourself")}</span>
                <ArrowRight className="w-3.5 h-3.5" />
            </Link>
        </div>
    )
}
