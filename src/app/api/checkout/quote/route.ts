import { NextRequest, NextResponse } from "next/server";

import {
  buildCheckoutQuote,
  CheckoutPricingError,
  fromCents,
} from "@/lib/discount-codes";

export async function POST(req: NextRequest) {
  try {
    const { courseIds, discountCode } = await req.json();

    const quote = await buildCheckoutQuote({
      courseIds: Array.isArray(courseIds) ? courseIds : [],
      discountCode,
    });

    return NextResponse.json({
      subtotal: fromCents(quote.subtotalCents),
      discount: fromCents(quote.discountTotalCents),
      total: fromCents(quote.totalCents),
      appliedDiscount: quote.appliedDiscount,
      lines: quote.lines.map((line) => ({
        courseId: line.courseId,
        title: line.title,
        baseAmount: fromCents(line.baseAmountCents),
        discountAmount: fromCents(line.discountAmountCents),
        finalAmount: fromCents(line.finalAmountCents),
        isDiscounted: line.isDiscounted,
      })),
    });
  } catch (error) {
    if (error instanceof CheckoutPricingError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to build checkout quote:", error);
    return NextResponse.json(
      { error: "Failed to build checkout quote." },
      { status: 500 }
    );
  }
}
