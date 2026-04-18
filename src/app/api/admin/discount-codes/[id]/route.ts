import { eq, sql } from "drizzle-orm";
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

function parseDiscountCodeId(idParam: string) {
  const id = Number(idParam);

  if (!Number.isInteger(id) || id <= 0) {
    throw new CheckoutPricingError("Invalid discount code id.");
  }

  return id;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminUser();

    const { id: rawId } = await context.params;
    const discountCodeId = parseDiscountCodeId(rawId);
    const input = parseDiscountCodeUpsertInput(await request.json());

    const existingCode = await db
      .select({ id: discountCodesTable.id })
      .from(discountCodesTable)
      .where(eq(discountCodesTable.id, discountCodeId))
      .limit(1);

    if (existingCode.length === 0) {
      return NextResponse.json(
        { error: "Discount code not found." },
        { status: 404 }
      );
    }

    const duplicateCode = await db
      .select({ id: discountCodesTable.id })
      .from(discountCodesTable)
      .where(eq(discountCodesTable.code, input.code));

    if (duplicateCode.some((discountCode) => discountCode.id !== discountCodeId)) {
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

    const updated = await db
      .update(discountCodesTable)
      .set({
        code: input.code,
        discount_type: input.discountType,
        discount_value: input.discountValue,
        course_id: input.courseId,
        is_active: input.isActive ? 1 : 0,
        updated_at: sql`current_timestamp`,
      })
      .where(eq(discountCodesTable.id, discountCodeId))
      .returning();

    return NextResponse.json({
      ...updated[0],
      is_active: updated[0].is_active === 1,
    });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof CheckoutPricingError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to update discount code:", error);
    return NextResponse.json(
      { error: "Failed to update discount code." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminUser();

    const { id: rawId } = await context.params;
    const discountCodeId = parseDiscountCodeId(rawId);

    const redemptions = await db
      .select({ id: discountCodeRedemptionsTable.id })
      .from(discountCodeRedemptionsTable)
      .where(eq(discountCodeRedemptionsTable.discount_code_id, discountCodeId))
      .limit(1);

    if (redemptions.length > 0) {
      return NextResponse.json(
        {
          error:
            "This discount code has already been used. Deactivate it instead of deleting it.",
        },
        { status: 409 }
      );
    }

    const deleted = await db
      .delete(discountCodesTable)
      .where(eq(discountCodesTable.id, discountCodeId))
      .returning({ id: discountCodesTable.id });

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "Discount code not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof CheckoutPricingError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to delete discount code:", error);
    return NextResponse.json(
      { error: "Failed to delete discount code." },
      { status: 500 }
    );
  }
}
