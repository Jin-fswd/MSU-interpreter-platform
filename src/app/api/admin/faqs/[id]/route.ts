import { eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { db } from "@/lib/db";
import { AdminAuthError, requireAdminUser } from "@/lib/admin-auth";
import { FaqValidationError, parseFaqId, parseFaqUpsertInput } from "@/lib/faqs";
import { faqsTable } from "@/db/schema";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminUser();

    const { id: rawId } = await context.params;
    const faqId = parseFaqId(rawId);
    const input = parseFaqUpsertInput(await request.json());

    const existing = await db
      .select({ id: faqsTable.id })
      .from(faqsTable)
      .where(eq(faqsTable.id, faqId))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
    }

    const updated = await db
      .update(faqsTable)
      .set({
        question: input.question,
        answer: input.answer,
        sort_order: input.sortOrder,
        is_active: input.isActive ? 1 : 0,
        updated_at: sql`current_timestamp`,
      })
      .where(eq(faqsTable.id, faqId))
      .returning();

    return NextResponse.json({
      ...updated[0],
      is_active: updated[0].is_active === 1,
    });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof FaqValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to update FAQ:", error);
    return NextResponse.json({ error: "Failed to update FAQ." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminUser();

    const { id: rawId } = await context.params;
    const faqId = parseFaqId(rawId);

    const deleted = await db
      .delete(faqsTable)
      .where(eq(faqsTable.id, faqId))
      .returning({ id: faqsTable.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof FaqValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to delete FAQ:", error);
    return NextResponse.json({ error: "Failed to delete FAQ." }, { status: 500 });
  }
}
