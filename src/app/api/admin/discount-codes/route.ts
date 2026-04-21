import { count, desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { db } from "@/lib/db";
import { requireAdminUser, AdminAuthError } from "@/lib/admin-auth";
import {
  CheckoutPricingError,
  parseDiscountCodeUpsertInput,
} from "@/lib/discount-codes";
import {
  coursesTable,
  discountCodeRedemptionsTable,
  discountCodesTable,
} from "@/db/schema";

export async function GET() {
  try {
    await requireAdminUser();

    const [courses, discountCodes] = await Promise.all([
      db
        .select({
          id: coursesTable.id,
          title: coursesTable.title,
        })
        .from(coursesTable)
        .where(eq(coursesTable.is_active, 1))
        .orderBy(desc(coursesTable.id)),
      db
        .select({
          id: discountCodesTable.id,
          code: discountCodesTable.code,
          discount_type: discountCodesTable.discount_type,
          discount_value: discountCodesTable.discount_value,
          course_id: discountCodesTable.course_id,
          is_active: discountCodesTable.is_active,
          created_at: discountCodesTable.created_at,
          updated_at: discountCodesTable.updated_at,
          course_title: coursesTable.title,
          redemption_count: count(discountCodeRedemptionsTable.id),
        })
        .from(discountCodesTable)
        .leftJoin(coursesTable, eq(discountCodesTable.course_id, coursesTable.id))
        .leftJoin(
          discountCodeRedemptionsTable,
          eq(discountCodesTable.id, discountCodeRedemptionsTable.discount_code_id)
        )
        .groupBy(
          discountCodesTable.id,
          discountCodesTable.code,
          discountCodesTable.discount_type,
          discountCodesTable.discount_value,
          discountCodesTable.course_id,
          discountCodesTable.is_active,
          discountCodesTable.created_at,
          discountCodesTable.updated_at,
          coursesTable.title
        )
        .orderBy(desc(discountCodesTable.id)),
    ]);

    return NextResponse.json({
      courses,
      discountCodes: discountCodes.map((discountCode) => ({
        ...discountCode,
        is_active: discountCode.is_active === 1,
      })),
    });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to fetch discount codes:", error);
    return NextResponse.json(
      { error: "Failed to fetch discount codes." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const adminUser = await requireAdminUser();
    const input = parseDiscountCodeUpsertInput(await request.json());

    const existingCode = await db
      .select({ id: discountCodesTable.id })
      .from(discountCodesTable)
      .where(eq(discountCodesTable.code, input.code))
      .limit(1);

    if (existingCode.length > 0) {
      return NextResponse.json(
        { error: "Discount code already exists." },
        { status: 409 }
      );
    }

    if (input.courseId !== null) {
      const course = await db
        .select({ id: coursesTable.id })
        .from(coursesTable)
        .where(eq(coursesTable.id, input.courseId))
        .limit(1);

      if (course.length === 0) {
        return NextResponse.json({ error: "Course not found." }, { status: 404 });
      }
    }

    const inserted = await db
      .insert(discountCodesTable)
      .values({
        code: input.code,
        discount_type: input.discountType,
        discount_value: input.discountValue,
        course_id: input.courseId,
        is_active: input.isActive ? 1 : 0,
        created_by: adminUser.id,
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

    if (error instanceof CheckoutPricingError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to create discount code:", error);
    return NextResponse.json(
      { error: "Failed to create discount code." },
      { status: 500 }
    );
  }
}
