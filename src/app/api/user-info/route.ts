import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";

// GET /api/user-info?email=...
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  if (!email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 });
  }
  const user = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));
  if (!user || user.length === 0) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json(user[0]);
}

// POST /api/user-info
export async function POST(req: NextRequest) {
  const { email, languageSpoken } = await req.json();
  if (!email || !languageSpoken) {
    return NextResponse.json(
      { error: "email and languageSpoken are required" },
      { status: 400 }
    );
  }
  await db
    .update(usersTable)
    .set({ languageSpoken })
    .where(eq(usersTable.email, email));
  return NextResponse.json({ success: true });
}

// PATCH /api/user-info
export async function PATCH(req: NextRequest) {
  const { email, firstname, lastname } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 });
  }

  if (firstname === undefined && lastname === undefined) {
    return NextResponse.json(
      { error: "firstname or lastname is required" },
      { status: 400 }
    );
  }

  await db
    .update(usersTable)
    .set({
      ...(firstname !== undefined ? { firstname: firstname || null } : {}),
      ...(lastname !== undefined ? { lastname: lastname || null } : {}),
    })
    .where(eq(usersTable.email, email));

  return NextResponse.json({ success: true });
}
