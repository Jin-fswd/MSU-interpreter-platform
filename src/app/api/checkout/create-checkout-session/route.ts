import { stripe } from "@/lib/stripe";
import {
  buildCheckoutQuote,
  CheckoutPricingError,
  serializePricingSnapshot,
} from "@/lib/discount-codes";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { courseIds, user_email, discountCode } = await req.json();

  try {
    if (!user_email) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const quote = await buildCheckoutQuote({
      courseIds: Array.isArray(courseIds) ? courseIds : [],
      discountCode,
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: quote.lines.map((line) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: line.title,
          },
          unit_amount: line.finalAmountCents,
        },
        quantity: 1,
      })),
      metadata: {
        user_email: user_email,
        course_ids: JSON.stringify(quote.lines.map((line) => line.courseId)),
        pricing_snapshot: serializePricingSnapshot(quote.lines),
        ...(quote.appliedDiscount
          ? {
              discount_code_id: String(quote.appliedDiscount.id),
              discount_code: quote.appliedDiscount.code,
              discount_type: quote.appliedDiscount.discountType,
              discount_value: String(quote.appliedDiscount.discountValue),
              discount_course_id:
                quote.appliedDiscount.courseId === null
                  ? "all"
                  : String(quote.appliedDiscount.courseId),
            }
          : {}),
      },
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/cart`,
    });

    return Response.json({ url: session.url });
  } catch (err) {
    if (err instanceof CheckoutPricingError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }

    console.error("Stripe error:", err);
    return NextResponse.json(
      { error: "Stripe Checkout failed" },
      { status: 500 }
    );
  }
}
