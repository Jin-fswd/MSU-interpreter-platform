import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { stripeLogsTable, usersTable, coursesTable } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  try {
    const logs = await db
      .select({
        id: stripeLogsTable.id,
        event_id: stripeLogsTable.event_id,
        event_type: stripeLogsTable.event_type,
        createdAt: stripeLogsTable.createdAt,
        amount: stripeLogsTable.amount,
        course_title: coursesTable.title,
      })
      .from(stripeLogsTable)
      .innerJoin(usersTable, eq(stripeLogsTable.user_id, usersTable.id))
      .leftJoin(coursesTable, eq(stripeLogsTable.course_id, coursesTable.id))
      .where(eq(usersTable.email, email))
      .orderBy(desc(stripeLogsTable.createdAt));

    return NextResponse.json(logs);
  } catch (error) {
    console.error("Failed to fetch payment history:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
