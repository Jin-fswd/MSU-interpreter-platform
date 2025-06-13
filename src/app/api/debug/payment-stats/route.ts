import { db } from "@/lib/db";
import { stripeLogsTable, usersTable, coursesTable } from "@/db/schema";
import { eq, desc, count, sum } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // 전체 결제 로그 수
    const totalLogs = await db.select({ count: count() }).from(stripeLogsTable);

    // 이벤트 타입별 통계
    const eventTypeStats = await db
      .select({
        event_type: stripeLogsTable.event_type,
        count: count(),
        total_amount: sum(stripeLogsTable.amount),
      })
      .from(stripeLogsTable)
      .groupBy(stripeLogsTable.event_type);

    // 최근 10개 결제 로그 (상세 정보)
    const recentPayments = await db
      .select({
        id: stripeLogsTable.id,
        event_id: stripeLogsTable.event_id,
        event_type: stripeLogsTable.event_type,
        amount: stripeLogsTable.amount,
        user_email: usersTable.email,
        course_title: coursesTable.title,
        created_at: stripeLogsTable.createdAt,
      })
      .from(stripeLogsTable)
      .leftJoin(usersTable, eq(stripeLogsTable.user_id, usersTable.id))
      .leftJoin(coursesTable, eq(stripeLogsTable.course_id, coursesTable.id))
      .orderBy(desc(stripeLogsTable.createdAt))
      .limit(10);

    // 성공한 결제만 필터링
    const successfulPayments = await db
      .select({
        count: count(),
        total_amount: sum(stripeLogsTable.amount),
      })
      .from(stripeLogsTable)
      .where(eq(stripeLogsTable.event_type, "checkout.session.completed"));

    return NextResponse.json({
      totalLogs: totalLogs[0]?.count || 0,
      eventTypeStats,
      recentPayments,
      successfulPayments: successfulPayments[0] || {
        count: 0,
        total_amount: 0,
      },
      debug: {
        message: "결제 데이터 디버그 정보",
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error in payment stats debug:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch payment stats",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
