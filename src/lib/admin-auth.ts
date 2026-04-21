import "server-only";

import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { rolesTable, usersTable } from "@/db/schema";

export class AdminAuthError extends Error {
  status: number;

  constructor(message: string, status = 403) {
    super(message);
    this.name = "AdminAuthError";
    this.status = status;
  }
}

export async function requireAdminUser() {
  const { getUser } = getKindeServerSession();
  const sessionUser = await getUser();

  if (!sessionUser?.email) {
    throw new AdminAuthError("Authentication required.", 401);
  }

  const rows = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      roleName: rolesTable.name,
    })
    .from(usersTable)
    .leftJoin(rolesTable, eq(usersTable.role_id, rolesTable.id))
    .where(eq(usersTable.email, sessionUser.email))
    .limit(1);

  const adminUser = rows[0];

  if (!adminUser) {
    throw new AdminAuthError("User not found.", 404);
  }

  if (adminUser.roleName !== "admin") {
    throw new AdminAuthError("Admin access required.", 403);
  }

  return {
    id: adminUser.id,
    email: adminUser.email,
  };
}
