import { db } from "@/lib/db";
import { linkedinRecommendationsTable, usersTable } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

const DEFAULT_PROFILE_IMAGE_URL = "/images/other/unnamed.png";

// GET: 최신 4개의 활성화된 LinkedIn Recommendations 가져오기
export async function GET() {
  try {
    const recommendations = await db
      .select({
        id: linkedinRecommendationsTable.id,
        recommender_name: linkedinRecommendationsTable.recommender_name,
        profile_image_url: linkedinRecommendationsTable.profile_image_url,
        content: linkedinRecommendationsTable.content,
        position: linkedinRecommendationsTable.position,
        company: linkedinRecommendationsTable.company,
        created_at: linkedinRecommendationsTable.created_at,
      })
      .from(linkedinRecommendationsTable)
      .where(eq(linkedinRecommendationsTable.is_active, 1))
      .orderBy(desc(linkedinRecommendationsTable.created_at))
      .limit(4);

    return NextResponse.json(recommendations);
  } catch (error) {
    console.error("Error fetching LinkedIn recommendations:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}

// POST: 새로운 LinkedIn Recommendation 추가
export async function POST(request: NextRequest) {
  try {
    const {
      userEmail,
      recommender_name,
      profile_image_url,
      content,
      position,
      company,
    } = await request.json();

    // 필수 필드 검증
    if (!userEmail || !recommender_name || !content) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 사용자 ID 찾기
    const user = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, userEmail))
      .limit(1);

    if (!user.length) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 새 추천 추가
    const newRecommendation = await db
      .insert(linkedinRecommendationsTable)
      .values({
        user_id: user[0].id,
        recommender_name,
        profile_image_url:
          (profile_image_url as string | undefined)?.trim() ||
          DEFAULT_PROFILE_IMAGE_URL,
        content,
        position: position || null,
        company: company || null,
        is_active: 0, // 기본적으로 비활성화 (관리자 승인 필요)
      })
      .returning();

    return NextResponse.json(newRecommendation[0], { status: 201 });
  } catch (error) {
    console.error("Error creating LinkedIn recommendation:", error);
    return NextResponse.json(
      { error: "Failed to create recommendation" },
      { status: 500 }
    );
  }
}
