import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rolesTable } from "@/db/schema";

export async function GET() {
  const roles = await db.select().from(rolesTable);
  return NextResponse.json(roles);
}
