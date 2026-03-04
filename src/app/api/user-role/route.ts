import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { usersTable, rolesTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  if (!email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 });
  }
  const user = await db
    .select({ roleName: rolesTable.name })
    .from(usersTable)
    .leftJoin(rolesTable, eq(usersTable.role_id, rolesTable.id))
    .where(eq(usersTable.email, email));
  if (!user || user.length === 0) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ role: user[0].roleName });
}
