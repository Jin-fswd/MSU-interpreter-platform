import { NextRequest } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/\bstripe";
import { db } from "@/lib/db";
import {
  stripeLogsTable,
  usersTable,
  userCoursesTable,
  coursesTable,
} from "@/db/schema";
import { eq, sql } from "drizzle-orm";

// 디비에 Log 저장 및 user_courses 테이블 업데이트, 해당 코스 total_enrolled 업데이트 하는 로직.
// 배포 할때는 Stripe 에서 Webhook을 "https://domain.com/api/checkout/webhook"으로 만들어야 하며, env에 해당 웹훅 secret 키가 필요함.
export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  console.log("hit webhook");

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("Webhook signature verification failed.", err.message);
    return new Response("Webhook Error", { status: 400 });
  }

  // Log 저장하는 로직.
  await db.insert(stripeLogsTable).values({
    event_id: event.id,
    event_type: event.type,
    payload: JSON.stringify(event),
  });

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const userEmail = session.metadata?.user_email;
    const courseIds = JSON.parse(session.metadata?.course_ids || "[]");

    if (userEmail && courseIds) {
      const user = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, userEmail));

      if (!user) {
        console.error("User not found for email:", userEmail);
        return new Response("User not found", { status: 404 });
      }

      for (const courseId of courseIds) {
        // 유저가 구매한 코스들을 user_courses 테이블에 업데이트
        await db.insert(userCoursesTable).values({
          user_id: user[0].id,
          course_id: courseId,
        });

        // 해당 코스의 tatal_enrolled 컬럼을 업데이트
        await db
          .update(coursesTable)
          .set({
            total_enrolled: sql`${coursesTable.total_enrolled} + 1`,
          })
          .where(eq(coursesTable.id, courseId));
      }
    }
  }

  return new Response("Webhook received", { status: 200 });
}
