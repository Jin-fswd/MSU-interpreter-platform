import { db } from "@/lib/db";
import { tagsTable, courseTagsTable } from "@/db/schema";
import { eq, desc, count } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// GET: 모든 태그 가져오기 (사용 횟수 포함)
export async function GET() {
  try {
    const tags = await db
      .select({
        id: tagsTable.id,
        tag_name: tagsTable.tag_name,
        usage_count: count(courseTagsTable.course_id),
      })
      .from(tagsTable)
      .leftJoin(courseTagsTable, eq(tagsTable.id, courseTagsTable.tag_id))
      .groupBy(tagsTable.id, tagsTable.tag_name)
      .orderBy(desc(count(courseTagsTable.course_id)), tagsTable.tag_name);

    return NextResponse.json(tags);
  } catch (error) {
    console.error("Error fetching tags:", error);
    return NextResponse.json(
      { error: "Failed to fetch tags" },
      { status: 500 }
    );
  }
}

// POST: 새 태그 생성
export async function POST(request: NextRequest) {
  try {
    const { tag_name } = await request.json();

    if (!tag_name || tag_name.trim() === "") {
      return NextResponse.json(
        { error: "Tag name is required" },
        { status: 400 }
      );
    }

    // 중복 태그 확인
    const existingTag = await db
      .select()
      .from(tagsTable)
      .where(eq(tagsTable.tag_name, tag_name.trim()));

    if (existingTag.length > 0) {
      return NextResponse.json(
        { error: "Tag already exists" },
        { status: 409 }
      );
    }

    const newTag = await db
      .insert(tagsTable)
      .values({
        tag_name: tag_name.trim(),
      })
      .returning();

    return NextResponse.json(newTag[0]);
  } catch (error) {
    console.error("Error creating tag:", error);
    return NextResponse.json(
      { error: "Failed to create tag" },
      { status: 500 }
    );
  }
}

// PUT: 태그 수정
export async function PUT(request: NextRequest) {
  try {
    const { id, tag_name } = await request.json();

    if (!id || !tag_name || tag_name.trim() === "") {
      return NextResponse.json(
        { error: "Tag ID and name are required" },
        { status: 400 }
      );
    }

    // 중복 태그 확인 (자기 자신 제외)
    const existingTag = await db
      .select()
      .from(tagsTable)
      .where(eq(tagsTable.tag_name, tag_name.trim()));

    if (existingTag.length > 0 && existingTag[0].id !== id) {
      return NextResponse.json(
        { error: "Tag name already exists" },
        { status: 409 }
      );
    }

    const updatedTag = await db
      .update(tagsTable)
      .set({
        tag_name: tag_name.trim(),
      })
      .where(eq(tagsTable.id, id))
      .returning();

    if (!updatedTag.length) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 });
    }

    return NextResponse.json(updatedTag[0]);
  } catch (error) {
    console.error("Error updating tag:", error);
    return NextResponse.json(
      { error: "Failed to update tag" },
      { status: 500 }
    );
  }
}

// DELETE: 태그 삭제
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Tag ID is required" },
        { status: 400 }
      );
    }

    // 태그가 사용 중인지 확인
    const tagUsage = await db
      .select()
      .from(courseTagsTable)
      .where(eq(courseTagsTable.tag_id, Number(id)));

    if (tagUsage.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete tag that is currently in use by courses" },
        { status: 409 }
      );
    }

    const deletedTag = await db
      .delete(tagsTable)
      .where(eq(tagsTable.id, Number(id)))
      .returning();

    if (!deletedTag.length) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Tag deleted successfully" });
  } catch (error) {
    console.error("Error deleting tag:", error);
    return NextResponse.json(
      { error: "Failed to delete tag" },
      { status: 500 }
    );
  }
}
