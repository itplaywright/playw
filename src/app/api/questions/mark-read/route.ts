import { db } from "@/db";
import { questions } from "@/db/schema";
import { auth } from "@/lib/auth";
import { and, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const ids = Array.isArray(body?.ids) ? body.ids.filter((id: unknown) => typeof id === "number" && Number.isInteger(id)) : null;
    if (ids?.length === 0) return NextResponse.json({ success: true });
    await db
        .update(questions)
        .set({ isReadByUser: true })
        .where(
            and(
                eq(questions.userId, session.user.id),
                eq(questions.status, "answered"),
                ids ? inArray(questions.id, ids) : undefined
            )
        );

    return NextResponse.json({ success: true });
}
