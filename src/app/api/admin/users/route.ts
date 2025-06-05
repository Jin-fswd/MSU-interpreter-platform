import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { usersTable, rolesTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const users = await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      firstname: usersTable.firstname,
      lastname: usersTable.lastname,
      email: usersTable.email,
      role_id: usersTable.role_id,
      roleName: rolesTable.name,
    })
    .from(usersTable)
    .leftJoin(rolesTable, eq(usersTable.role_id, rolesTable.id));
  return NextResponse.json(users);
}

export async function PATCH(req: Request) {
  const { id, role_id } = await req.json();
  if (!id || !role_id) {
    return NextResponse.json(
      { error: "id and role_id are required" },
      { status: 400 }
    );
  }
  await db.update(usersTable).set({ role_id }).where(eq(usersTable.id, id));
  return NextResponse.json({ success: true });
}
