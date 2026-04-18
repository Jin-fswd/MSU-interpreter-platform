// /app/api/courses/update/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { coursesTable, courseTagsTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createShortTextPreview, isRichTextEmpty } from "@/lib/rich-text";

export async function PUT(req: NextRequest) {
  try {
    const formData = await req.formData();

    const courseId = Number(formData.get("courseId"));
    const title = formData.get("courseName") as string;
    const description = formData.get("courseDescription") as string;
    const imagePath = formData.get("imagePath") as string;
    const price = Number(formData.get("price"));
    const duration = Number(formData.get("duration"));
    const certificateEnabled = formData.get("certificateEnabled") as string;
    const tagIds = formData.getAll("courseTags").map((id) => Number(id));

    if (!courseId || !title || !description || !imagePath) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    if (isRichTextEmpty(description)) {
      return NextResponse.json(
        { error: "Description is required" },
        { status: 400 }
      );
    }

    await db
      .update(coursesTable)
      .set({
        title,
        description,
        shortDescription: createShortTextPreview(description, 100),
        imageUrl: imagePath,
        price,
        duration,
        certificate_enabled: certificateEnabled === "true" ? 1 : 0,
      })
      .where(eq(coursesTable.id, courseId));

    await db
      .delete(courseTagsTable)
      .where(eq(courseTagsTable.course_id, courseId));
    const tagRows = tagIds.map((tagId) => ({
      course_id: courseId,
      tag_id: tagId,
    }));
    if (tagRows.length > 0) {
      await db.insert(courseTagsTable).values(tagRows);
    }

    return NextResponse.json({ message: "Course updated successfully" });
  } catch (error) {
    console.error("Error updating course:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
