import { NextRequest } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import {
  ensureUserCourseEnrollments,
  parseCourseIds,
} from "@/lib/course-enrollment";
import { syncDiscountCodeRedemptions } from "@/lib/discount-codes";
import { syncStripeCheckoutRecords } from "@/lib/stripe-payment-details";

// 디비에 Log 저장 및 user_courses 테이블 업데이트, 해당 코스 total_enrolled 업데이트 하는 로직.
// 배포 할때는 Stripe 에서 Webhook을 "https://domain.com/api/checkout/webhook"으로 만들어야 하며, env에 해당 웹훅 secret 키가 필요함.
export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error("Webhook signature verification failed.", error);
    return new Response("Webhook Error", { status: 400 });
  }
  const session = event.data.object as Stripe.Checkout.Session;

  const userEmail = session.metadata?.user_email;
  const courseIds = parseCourseIds(session.metadata?.course_ids);

  if (event.type !== "checkout.session.completed") {
    return new Response("Webhook received", { status: 200 });
  }

  console.log("Stripe checkout.session.completed webhook:", {
    eventId: event.id,
    eventType: event.type,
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
      typeof session.amount_total === "number" ? session.amount_total / 100 : null,
    currency: session.currency ?? null,
  });

  if (userEmail && courseIds.length > 0) {
    const { userId } = await ensureUserCourseEnrollments(userEmail, courseIds);

    if (!userId) {
      console.error("User not found for email:", userEmail);
      return new Response("User not found", { status: 404 });
    }

    await syncStripeCheckoutRecords(session, userId, userEmail, courseIds, event.id);
    await syncDiscountCodeRedemptions(session, userId);
  }

  return new Response("Webhook received", { status: 200 });
}
