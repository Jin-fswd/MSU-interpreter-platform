import { db } from "@/lib/db";
import {
  stripeLogsTable,
  stripePaymentDetailsTable,
  usersTable,
  coursesTable,
} from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// GET: 모든 결제 내역 가져오기 (관리자용)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const getEventTypes = searchParams.get("eventTypes");

    // 이벤트 타입 목록만 요청하는 경우
    if (getEventTypes === "true") {
      const eventTypes = await db
        .selectDistinct({ event_type: stripeLogsTable.event_type })
        .from(stripeLogsTable)
        .orderBy(stripeLogsTable.event_type);

      return NextResponse.json(eventTypes.map((et) => et.event_type));
    }

    // 기존 결제 내역 조회
    const paymentHistory = await db
      .select({
        id: stripeLogsTable.id,
        event_id: stripeLogsTable.event_id,
        payment_intent_id: stripePaymentDetailsTable.payment_intent_id,
        user_email: usersTable.email,
        user_name: usersTable.username,
        course_title: coursesTable.title,
        amount: stripeLogsTable.amount,
        event_type: stripeLogsTable.event_type,
        created_at: stripeLogsTable.createdAt,
      })
      .from(stripeLogsTable)
      .leftJoin(
        stripePaymentDetailsTable,
        eq(stripePaymentDetailsTable.stripe_log_id, stripeLogsTable.id)
      )
      .leftJoin(usersTable, eq(stripeLogsTable.user_id, usersTable.id))
      .leftJoin(coursesTable, eq(stripeLogsTable.course_id, coursesTable.id))
      .orderBy(desc(stripeLogsTable.createdAt));

    return NextResponse.json(paymentHistory);
  } catch (error) {
    console.error("Error fetching payment history:", error);
    return NextResponse.json(
      { error: "Failed to fetch payment history" },
      { status: 500 }
    );
  }
}
