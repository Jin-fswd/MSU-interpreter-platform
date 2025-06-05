import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { stripeLogsTable } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  const logs = await db
    .select()
    .from(stripeLogsTable)
    .orderBy(desc(stripeLogsTable.createdAt));
  return NextResponse.json(logs);
}
