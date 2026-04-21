import { asc, desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { db } from "@/lib/db";
import { AdminAuthError, requireAdminUser } from "@/lib/admin-auth";
import { FaqValidationError, parseFaqUpsertInput } from "@/lib/faqs";
import { faqsTable } from "@/db/schema";

export async function GET() {
  try {
    await requireAdminUser();

    const faqs = await db
      .select({
        id: faqsTable.id,
        question: faqsTable.question,
        answer: faqsTable.answer,
        sort_order: faqsTable.sort_order,
        is_active: faqsTable.is_active,
        created_at: faqsTable.created_at,
        updated_at: faqsTable.updated_at,
      })
      .from(faqsTable)
      .orderBy(asc(faqsTable.sort_order), desc(faqsTable.updated_at), asc(faqsTable.id));

    return NextResponse.json({
      faqs: faqs.map((faq) => ({
        ...faq,
        is_active: faq.is_active === 1,
      })),
    });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to fetch FAQs:", error);
    return NextResponse.json({ error: "Failed to fetch FAQs." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();

    const input = parseFaqUpsertInput(await request.json());

    const inserted = await db
      .insert(faqsTable)
      .values({
        question: input.question,
        answer: input.answer,
        sort_order: input.sortOrder,
        is_active: input.isActive ? 1 : 0,
      })
      .returning();

    return NextResponse.json({
      ...inserted[0],
      is_active: inserted[0].is_active === 1,
    });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof FaqValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to create FAQ:", error);
    return NextResponse.json({ error: "Failed to create FAQ." }, { status: 500 });
  }
}
