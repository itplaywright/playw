import { ImageResponse } from "next/og"

export const dynamic = "force-static"

export function GET() {
    return new ImageResponse(
        <div style={{ display: "flex", width: "100%", height: "100%", flexDirection: "column", padding: 76,
            background: "linear-gradient(120deg, #020617 15%, #172554 100%)", color: "white" }}>
            <div style={{ fontSize: 32, color: "#67e8f9", letterSpacing: 4 }}>IT PLAYWRIGHT</div>
            <div style={{ fontSize: 100, marginTop: 60 }}>Playwright</div>
            <div style={{ fontSize: 76, color: "#a5b4fc" }}>Test Automation</div>
            <div style={{ display: "flex", marginTop: 66 }}>
                {["TypeScript", "Python", "C#"].map(language =>
                    <div key={language} style={{ fontSize: 32, border: "2px solid #475569",
                        borderRadius: 18, padding: "12px 28px", marginRight: 20 }}>{language}</div>
                )}
            </div>
        </div>, { width: 1200, height: 630 })
}
