import { handleAuth } from "@kinde-oss/kinde-auth-nextjs/server";

// 파일: app/api/auth/success/route.ts
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { db } from "@/lib/db";
import { usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (req: NextRequest) => {
  try {
    console.log("🚀 success 콜백 시작");

    // 세션에서 유저 정보 가져오기
    const { getUser } = getKindeServerSession();
    const user = await getUser();

    if (!user?.email) {
      console.log("❌ 유저 정보 없음");
      return NextResponse.json(
        { error: "No user info from Kinde" },
        { status: 401 }
      );
    }

    // DB에 이미 있는 유저인지 확인
    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, user.email));

    // 없으면 새로 저장
    if (existing.length === 0) {
      await db.insert(usersTable).values({
        username: user.email.split("@")[0],
        name: user.given_name || null,
        email: user.email,
      });
      console.log("✅ 유저 DB 저장 성공");
    }

    // 로그인 후 리디렉션
    return NextResponse.redirect(`${process.env.KINDE_SITE_URL}/dashboard`);
  } catch (e) {
    console.error("⚠️ success 처리 중 에러 발생:", e);
    return NextResponse.redirect(process.env.KINDE_SITE_URL ?? "/");
  }
};
