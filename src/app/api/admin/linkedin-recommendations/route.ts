import { db } from "@/lib/db";
import { linkedinRecommendationsTable, usersTable } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

const DEFAULT_PROFILE_IMAGE_URL = "/images/other/unnamed.png";

// GET: 모든 LinkedIn Recommendations 가져오기 (관리자용)
export async function GET() {
  try {
    const recommendations = await db
      .select({
        id: linkedinRecommendationsTable.id,
        user_email: usersTable.email,
        recommender_name: linkedinRecommendationsTable.recommender_name,
        profile_image_url: linkedinRecommendationsTable.profile_image_url,
        content: linkedinRecommendationsTable.content,
        position: linkedinRecommendationsTable.position,
        company: linkedinRecommendationsTable.company,
        is_active: linkedinRecommendationsTable.is_active,
        created_at: linkedinRecommendationsTable.created_at,
      })
      .from(linkedinRecommendationsTable)
      .leftJoin(
        usersTable,
        eq(linkedinRecommendationsTable.user_id, usersTable.id)
      )
      .orderBy(desc(linkedinRecommendationsTable.created_at));

    return NextResponse.json(recommendations);
  } catch (error) {
    console.error("Error fetching all LinkedIn recommendations:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}

// PATCH: LinkedIn Recommendation 상태 업데이트 (승인/거부)
export async function PATCH(request: NextRequest) {
  try {
    const { id, is_active } = await request.json();

    if (!id || (is_active !== 0 && is_active !== 1)) {
      return NextResponse.json(
        { error: "Invalid parameters" },
        { status: 400 }
      );
    }

    const updatedRecommendation = await db
      .update(linkedinRecommendationsTable)
      .set({
        is_active,
        updated_at: new Date().toISOString(),
      })
      .where(eq(linkedinRecommendationsTable.id, id))
      .returning();

    if (!updatedRecommendation.length) {
      return NextResponse.json(
        { error: "Recommendation not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedRecommendation[0]);
  } catch (error) {
    console.error("Error updating LinkedIn recommendation:", error);
    return NextResponse.json(
      { error: "Failed to update recommendation" },
      { status: 500 }
    );
  }
}

// PUT: LinkedIn Recommendation 내용 수정
export async function PUT(request: NextRequest) {
  try {
    const {
      id,
      recommender_name,
      profile_image_url,
      content,
      position,
      company,
    } = await request.json();

    if (!id || !recommender_name || !content) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const updatedRecommendation = await db
      .update(linkedinRecommendationsTable)
      .set({
        recommender_name,
        profile_image_url:
          (profile_image_url as string | undefined)?.trim() ||
          DEFAULT_PROFILE_IMAGE_URL,
        content,
        position: position || null,
        company: company || null,
        updated_at: new Date().toISOString(),
      })
      .where(eq(linkedinRecommendationsTable.id, id))
      .returning();

    if (!updatedRecommendation.length) {
      return NextResponse.json(
        { error: "Recommendation not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedRecommendation[0]);
  } catch (error) {
    console.error("Error updating LinkedIn recommendation content:", error);
    return NextResponse.json(
      { error: "Failed to update recommendation content" },
      { status: 500 }
    );
  }
}

// DELETE: LinkedIn Recommendation 삭제
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Missing recommendation ID" },
        { status: 400 }
      );
    }

    const deletedRecommendation = await db
      .delete(linkedinRecommendationsTable)
      .where(eq(linkedinRecommendationsTable.id, Number(id)))
      .returning();

    if (!deletedRecommendation.length) {
      return NextResponse.json(
        { error: "Recommendation not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Recommendation deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting LinkedIn recommendation:", error);
    return NextResponse.json(
      { error: "Failed to delete recommendation" },
      { status: 500 }
    );
  }
}
