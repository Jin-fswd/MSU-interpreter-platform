import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { usersTable } from "@/db/schema";

export async function GET() {
  const users = await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      name: usersTable.name,
      email: usersTable.email,
      role: usersTable.role,
    })
    .from(usersTable);
  return NextResponse.json(users);
}
