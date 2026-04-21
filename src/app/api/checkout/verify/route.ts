import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import {
  ensureUserCourseEnrollments,
  parseCourseIds,
} from "@/lib/course-enrollment";
import { syncDiscountCodeRedemptions } from "@/lib/discount-codes";
import { syncStripeCheckoutRecords } from "@/lib/stripe-payment-details";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid") {
      const userEmail = session.metadata?.user_email;
      const courseIds = parseCourseIds(session.metadata?.course_ids);

      console.log("Stripe checkout verify success:", {
        sessionId: session.id,
        paymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? null,
        paymentStatus: session.payment_status,
        customerEmail: session.customer_details?.email ?? null,
        metadataUserEmail: userEmail ?? null,
        courseIds,
        amountTotal:
          typeof session.amount_total === "number"
            ? session.amount_total / 100
            : null,
        currency: session.currency ?? null,
      });

      if (userEmail && courseIds.length > 0) {
        const { userId } = await ensureUserCourseEnrollments(userEmail, courseIds);

        if (userId) {
          await syncStripeCheckoutRecords(session, userId, userEmail, courseIds);
          await syncDiscountCodeRedemptions(session, userId);
        }
      }

      return NextResponse.json({
        success: true,
        courses: JSON.stringify(courseIds),
      });
    } else {
      return NextResponse.json({ error: "Not paid" }, { status: 403 });
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Invalid session" }, { status: 400 });
  }
}
