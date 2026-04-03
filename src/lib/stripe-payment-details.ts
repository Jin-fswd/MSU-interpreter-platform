import Stripe from "stripe";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { stripeLogsTable, stripePaymentDetailsTable } from "@/db/schema";

export async function saveStripePaymentDetail(
  stripeLogId: number,
  session: Stripe.Checkout.Session,
  metadataUserEmail: string | undefined,
  courseIds: number[]
) {
  const paymentDetail = {
    stripe_log_id: stripeLogId,
    session_id: session.id,
    payment_intent_id:
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id ?? null,
    payment_status: session.payment_status ?? null,
    customer_email: session.customer_details?.email ?? null,
    metadata_user_email: metadataUserEmail ?? null,
    course_ids: JSON.stringify(courseIds),
    amount_total:
      typeof session.amount_total === "number" ? session.amount_total / 100 : null,
    currency: session.currency ?? null,
  };

  const existingDetail = await db
    .select({ id: stripePaymentDetailsTable.id })
    .from(stripePaymentDetailsTable)
    .where(eq(stripePaymentDetailsTable.stripe_log_id, stripeLogId))
    .limit(1);

  if (existingDetail.length === 0) {
    await db.insert(stripePaymentDetailsTable).values(paymentDetail);
    return;
  }

  await db
    .update(stripePaymentDetailsTable)
    .set(paymentDetail)
    .where(eq(stripePaymentDetailsTable.stripe_log_id, stripeLogId));
}

export async function syncStripeCheckoutRecords(
  session: Stripe.Checkout.Session,
  userId: number,
  metadataUserEmail: string | undefined,
  courseIds: number[],
  eventId?: string
) {
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id);

  for (let i = 0; i < courseIds.length; i++) {
    const courseId = courseIds[i];
    const item = lineItems.data[i];

    if (!item) {
      console.warn(`No line item for courseId ${courseId}`);
      continue;
    }

    const existingBySession = await db
      .select({ id: stripeLogsTable.id })
      .from(stripeLogsTable)
      .innerJoin(
        stripePaymentDetailsTable,
        eq(stripePaymentDetailsTable.stripe_log_id, stripeLogsTable.id)
      )
      .where(
        and(
          eq(stripeLogsTable.course_id, courseId),
          eq(stripePaymentDetailsTable.session_id, session.id)
        )
      )
      .limit(1);

    const existingByEvent =
      eventId === undefined
        ? []
        : await db
            .select({ id: stripeLogsTable.id })
            .from(stripeLogsTable)
            .where(
              and(
                eq(stripeLogsTable.event_id, eventId),
                eq(stripeLogsTable.course_id, courseId)
              )
            )
            .limit(1);

    let stripeLogId =
      existingBySession[0]?.id ?? existingByEvent[0]?.id ?? null;

    if (stripeLogId === null) {
      const insertedLog = await db
        .insert(stripeLogsTable)
        .values({
          event_id: eventId ?? null,
          event_type: "checkout.session.completed",
          user_id: userId,
          course_id: courseId,
          amount: (item.amount_total ?? 0) / 100,
          payload: JSON.stringify({
            source: eventId ? "checkout.webhook" : "checkout.verify",
            session,
          }),
        })
        .returning({ id: stripeLogsTable.id });

      stripeLogId = insertedLog[0]?.id ?? null;
    }

    if (stripeLogId !== null && eventId) {
      await db
        .update(stripeLogsTable)
        .set({
          event_id: eventId,
          event_type: "checkout.session.completed",
        })
        .where(eq(stripeLogsTable.id, stripeLogId));
    }

    if (stripeLogId !== null) {
      await saveStripePaymentDetail(
        stripeLogId,
        session,
        metadataUserEmail,
        courseIds
      );
    }
  }
}
