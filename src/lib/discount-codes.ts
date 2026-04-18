import "server-only";

import type Stripe from "stripe";
import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  coursesTable,
  discountCodeRedemptionsTable,
  discountCodesTable,
  type DiscountCode,
} from "@/db/schema";

export type DiscountType = "percent" | "fixed";

export type CheckoutPricingLine = {
  courseId: number;
  title: string;
  baseAmountCents: number;
  discountAmountCents: number;
  finalAmountCents: number;
  isDiscounted: boolean;
};

export type AppliedDiscountSnapshot = {
  id: number;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  courseId: number | null;
};

export type CheckoutQuote = {
  lines: CheckoutPricingLine[];
  subtotalCents: number;
  discountTotalCents: number;
  totalCents: number;
  appliedDiscount: AppliedDiscountSnapshot | null;
};

export type DiscountCodeUpsertInput = {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  courseId: number | null;
  isActive: boolean;
};

export class CheckoutPricingError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "CheckoutPricingError";
    this.status = status;
  }
}

function toCents(amount: number) {
  return Math.round(amount * 100);
}

export function fromCents(amountCents: number) {
  return Number((amountCents / 100).toFixed(2));
}

export function normalizeDiscountCode(rawCode?: string | null) {
  const code = rawCode?.trim().toUpperCase() ?? "";
  return code.length > 0 ? code : null;
}

function assertValidDiscountType(value: string): DiscountType {
  if (value === "percent" || value === "fixed") {
    return value;
  }

  throw new CheckoutPricingError("Unsupported discount type.");
}

function toAppliedDiscountSnapshot(discountCode: DiscountCode): AppliedDiscountSnapshot {
  return {
    id: discountCode.id,
    code: discountCode.code,
    discountType: assertValidDiscountType(discountCode.discount_type),
    discountValue: discountCode.discount_value,
    courseId: discountCode.course_id,
  };
}

function applyPercentDiscount(baseAmountCents: number, percent: number) {
  const rawDiscount = Math.round((baseAmountCents * percent) / 100);
  return Math.min(rawDiscount, baseAmountCents);
}

function allocateFixedDiscount(
  baseAmounts: number[],
  fixedDiscountCents: number
) {
  const totalBase = baseAmounts.reduce((sum, amount) => sum + amount, 0);
  const cappedDiscount = Math.min(fixedDiscountCents, totalBase);
  const discounts = baseAmounts.map(() => 0);

  if (cappedDiscount <= 0 || totalBase <= 0) {
    return discounts;
  }

  let remainingDiscount = cappedDiscount;

  for (let index = 0; index < baseAmounts.length; index += 1) {
    const baseAmount = baseAmounts[index];

    if (index === baseAmounts.length - 1) {
      discounts[index] = Math.min(remainingDiscount, baseAmount);
      break;
    }

    const proportionalShare = Math.floor((baseAmount / totalBase) * cappedDiscount);
    const appliedDiscount = Math.min(proportionalShare, baseAmount);
    discounts[index] = appliedDiscount;
    remainingDiscount -= appliedDiscount;
  }

  return discounts;
}

async function getCoursesForCheckout(courseIds: number[]) {
  const normalizedCourseIds = [...new Set(courseIds)]
    .map((courseId) => Number(courseId))
    .filter((courseId) => Number.isInteger(courseId) && courseId > 0);

  if (normalizedCourseIds.length === 0) {
    throw new CheckoutPricingError("Select at least one course.");
  }

  const courses = await db
    .select({
      id: coursesTable.id,
      title: coursesTable.title,
      price: coursesTable.price,
    })
    .from(coursesTable)
    .where(
      and(
        inArray(coursesTable.id, normalizedCourseIds),
        eq(coursesTable.is_active, 1)
      )
    );

  if (courses.length !== normalizedCourseIds.length) {
    throw new CheckoutPricingError("Some courses are no longer available.");
  }

  const coursesById = new Map(courses.map((course) => [course.id, course]));

  return normalizedCourseIds.map((courseId) => {
    const course = coursesById.get(courseId);

    if (!course) {
      throw new CheckoutPricingError("Some courses are no longer available.");
    }

    return {
      id: course.id,
      title: course.title,
      priceCents: toCents(course.price),
    };
  });
}

async function getActiveDiscountCodeByCode(rawCode?: string | null) {
  const code = normalizeDiscountCode(rawCode);

  if (!code) {
    return null;
  }

  const discountCodes = await db
    .select()
    .from(discountCodesTable)
    .where(
      and(eq(discountCodesTable.code, code), eq(discountCodesTable.is_active, 1))
    )
    .limit(1);

  const discountCode = discountCodes[0];

  if (!discountCode) {
    throw new CheckoutPricingError("Invalid or inactive discount code.");
  }

  return toAppliedDiscountSnapshot(discountCode);
}

function applyDiscountToCourses(
  courses: Awaited<ReturnType<typeof getCoursesForCheckout>>,
  appliedDiscount: AppliedDiscountSnapshot | null
) {
  const baseLines = courses.map((course) => ({
    courseId: course.id,
    title: course.title,
    baseAmountCents: course.priceCents,
    discountAmountCents: 0,
    finalAmountCents: course.priceCents,
    isDiscounted: false,
  }));

  if (!appliedDiscount) {
    return baseLines;
  }

  const applicableIndexes = baseLines
    .map((line, index) => ({ line, index }))
    .filter(({ line }) =>
      appliedDiscount.courseId === null
        ? true
        : line.courseId === appliedDiscount.courseId
    );

  if (applicableIndexes.length === 0) {
    throw new CheckoutPricingError(
      "This discount code does not apply to the selected courses."
    );
  }

  if (appliedDiscount.discountType === "percent") {
    if (appliedDiscount.discountValue <= 0 || appliedDiscount.discountValue > 100) {
      throw new CheckoutPricingError("Discount code configuration is invalid.");
    }

    for (const { index } of applicableIndexes) {
      const line = baseLines[index];
      const discountAmountCents = applyPercentDiscount(
        line.baseAmountCents,
        appliedDiscount.discountValue
      );
      line.discountAmountCents = discountAmountCents;
      line.finalAmountCents = line.baseAmountCents - discountAmountCents;
      line.isDiscounted = discountAmountCents > 0;
    }

    return baseLines;
  }

  if (appliedDiscount.discountValue <= 0) {
    throw new CheckoutPricingError("Discount code configuration is invalid.");
  }

  const fixedDiscounts = allocateFixedDiscount(
    applicableIndexes.map(({ line }) => line.baseAmountCents),
    toCents(appliedDiscount.discountValue)
  );

  applicableIndexes.forEach(({ index }, applicableIndex) => {
    const line = baseLines[index];
    const discountAmountCents = fixedDiscounts[applicableIndex];
    line.discountAmountCents = discountAmountCents;
    line.finalAmountCents = line.baseAmountCents - discountAmountCents;
    line.isDiscounted = discountAmountCents > 0;
  });

  return baseLines;
}

export async function buildCheckoutQuote({
  courseIds,
  discountCode,
}: {
  courseIds: number[];
  discountCode?: string | null;
}) {
  const courses = await getCoursesForCheckout(courseIds);
  const appliedDiscount = await getActiveDiscountCodeByCode(discountCode);
  const lines = applyDiscountToCourses(courses, appliedDiscount);
  const subtotalCents = lines.reduce(
    (sum, line) => sum + line.baseAmountCents,
    0
  );
  const discountTotalCents = lines.reduce(
    (sum, line) => sum + line.discountAmountCents,
    0
  );
  const totalCents = lines.reduce((sum, line) => sum + line.finalAmountCents, 0);

  return {
    lines,
    subtotalCents,
    discountTotalCents,
    totalCents,
    appliedDiscount,
  } satisfies CheckoutQuote;
}

export function serializePricingSnapshot(lines: CheckoutPricingLine[]) {
  return lines
    .map(
      (line) =>
        `${line.courseId}:${line.baseAmountCents}:${line.discountAmountCents}:${line.finalAmountCents}`
    )
    .join("|");
}

export function parsePricingSnapshot(rawSnapshot?: string | null) {
  if (!rawSnapshot) {
    return [];
  }

  return rawSnapshot
    .split("|")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [courseId, baseAmountCents, discountAmountCents, finalAmountCents] =
        entry.split(":");

      return {
        courseId: Number(courseId),
        baseAmountCents: Number(baseAmountCents),
        discountAmountCents: Number(discountAmountCents),
        finalAmountCents: Number(finalAmountCents),
      };
    })
    .filter(
      (entry) =>
        Number.isInteger(entry.courseId) &&
        Number.isInteger(entry.baseAmountCents) &&
        Number.isInteger(entry.discountAmountCents) &&
        Number.isInteger(entry.finalAmountCents)
    );
}

export function parseAppliedDiscountFromMetadata(
  metadata: Stripe.Metadata | null | undefined
) {
  const rawId = metadata?.discount_code_id;

  if (!rawId) {
    return null;
  }

  const id = Number(rawId);

  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  const code = normalizeDiscountCode(metadata?.discount_code);
  const discountType = metadata?.discount_type;
  const discountValue = Number(metadata?.discount_value);
  const rawCourseId = metadata?.discount_course_id;
  const courseId =
    rawCourseId && rawCourseId !== "all" ? Number(rawCourseId) : null;

  if (
    !code ||
    (discountType !== "percent" && discountType !== "fixed") ||
    !Number.isFinite(discountValue)
  ) {
    return null;
  }

  return {
    id,
    code,
    discountType,
    discountValue,
    courseId:
      courseId !== null && Number.isInteger(courseId) && courseId > 0
        ? courseId
        : null,
  } satisfies AppliedDiscountSnapshot;
}

export function parseDiscountCodeUpsertInput(payload: unknown) {
  if (!payload || typeof payload !== "object") {
    throw new CheckoutPricingError("Invalid discount code payload.");
  }

  const candidate = payload as Record<string, unknown>;
  const code = normalizeDiscountCode(
    typeof candidate.code === "string" ? candidate.code : null
  );
  const discountType = candidate.discountType;
  const discountValue = Number(candidate.discountValue);
  const rawCourseId = candidate.courseId;
  const isActive =
    typeof candidate.isActive === "boolean" ? candidate.isActive : true;

  if (!code) {
    throw new CheckoutPricingError("Discount code is required.");
  }

  if (discountType !== "percent" && discountType !== "fixed") {
    throw new CheckoutPricingError("Choose a valid discount type.");
  }

  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    throw new CheckoutPricingError("Discount value must be greater than zero.");
  }

  if (discountType === "percent" && discountValue > 100) {
    throw new CheckoutPricingError("Percentage discounts cannot exceed 100.");
  }

  const courseId =
    rawCourseId === null ||
    rawCourseId === undefined ||
    rawCourseId === "" ||
    Number(rawCourseId) === 0
      ? null
      : Number(rawCourseId);

  if (courseId !== null && (!Number.isInteger(courseId) || courseId <= 0)) {
    throw new CheckoutPricingError("Choose a valid course.");
  }

  return {
    code,
    discountType,
    discountValue,
    courseId,
    isActive,
  } satisfies DiscountCodeUpsertInput;
}

export async function syncDiscountCodeRedemptions(
  session: Stripe.Checkout.Session,
  userId: number
) {
  const appliedDiscount = parseAppliedDiscountFromMetadata(session.metadata);

  if (!appliedDiscount) {
    return;
  }

  const pricingSnapshot = parsePricingSnapshot(session.metadata?.pricing_snapshot);

  if (pricingSnapshot.length === 0) {
    return;
  }

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id ?? null;

  await db.transaction(async (tx) => {
    for (const line of pricingSnapshot) {
      if (line.discountAmountCents <= 0) {
        continue;
      }

      const redemptionPayload = {
        discount_code_id: appliedDiscount.id,
        discount_code: appliedDiscount.code,
        discount_type: appliedDiscount.discountType,
        discount_value: appliedDiscount.discountValue,
        user_id: userId,
        course_id: line.courseId,
        stripe_session_id: session.id,
        stripe_payment_intent_id: paymentIntentId,
        amount_before: fromCents(line.baseAmountCents),
        discount_amount: fromCents(line.discountAmountCents),
        amount_after: fromCents(line.finalAmountCents),
        currency: session.currency ?? "usd",
      };

      const existingRedemption = await tx
        .select({ id: discountCodeRedemptionsTable.id })
        .from(discountCodeRedemptionsTable)
        .where(
          and(
            eq(discountCodeRedemptionsTable.stripe_session_id, session.id),
            eq(discountCodeRedemptionsTable.course_id, line.courseId)
          )
        )
        .limit(1);

      if (existingRedemption.length === 0) {
        await tx.insert(discountCodeRedemptionsTable).values(redemptionPayload);
        continue;
      }

      await tx
        .update(discountCodeRedemptionsTable)
        .set(redemptionPayload)
        .where(eq(discountCodeRedemptionsTable.id, existingRedemption[0].id));
    }
  });
}
