import { db } from "@/db";
import { questions } from "@/db/schema";
import { auth } from "@/lib/auth";
import { and, eq, count } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const unread = and(
        eq(questions.userId, session.user.id),
        eq(questions.status, "answered"),
        eq(questions.isReadByUser, false)
    );
    if (new URL(request.url).searchParams.get("ids") === "1") {
        const rows = await db.select({ id: questions.id }).from(questions).where(unread);
        return NextResponse.json({ count: rows.length, ids: rows.map(row => row.id) });
    }
    const [result] = await db
        .select({ value: count() })
        .from(questions)
        .where(unread);

    return NextResponse.json({ count: result?.value || 0 });
}
