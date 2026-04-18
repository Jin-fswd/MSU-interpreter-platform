import { db } from "@/lib/db";
import { coursesTable, courseTagsTable } from "@/db/schema";
import { createShortTextPreview, isRichTextEmpty } from "@/lib/rich-text";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const courseName = formData.get("courseName") as string;
    const courseDescription = formData.get("courseDescription") as string;
    const courseTags = formData.getAll("courseTags") as string[];
    const coursePrice = formData.get("price") as string;
    const courseDuration = formData.get("duration") as string;
    const courseThumbnail = formData.get("imagePath") as string;
    const certificateEnabled = formData.get("certificateEnabled") as string;

    // 빠진 필드 있는지 확인.
    if (
      !courseName ||
      !courseDescription ||
      !coursePrice ||
      !courseDuration ||
      !courseThumbnail
    ) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400 }
      );
    }

    if (isRichTextEmpty(courseDescription)) {
      return new Response(
        JSON.stringify({ error: "Description is required" }),
        { status: 400 }
      );
    }

    if (courseName.length > 255) {
      return new Response(
        JSON.stringify({
          error: "Course Name/Description character limit exceeded",
        }),
        { status: 400 }
      );
    }

    const newCourse = await db
      .insert(coursesTable)
      .values({
        title: courseName,
        description: courseDescription,
        shortDescription: createShortTextPreview(courseDescription, 100),
        imageUrl: courseThumbnail,
        price: Number(coursePrice),
        duration: Number(courseDuration),
        certificate_enabled: certificateEnabled === "true" ? 1 : 0,
      })
      .returning({ id: coursesTable.id });

    if (courseTags.length > 0) {
      courseTags.map(async (tag) => {
        await db.insert(courseTagsTable).values({
          course_id: newCourse[0].id,
          tag_id: Number(tag),
        });
      });
    }

    return new Response(JSON.stringify({ id: newCourse[0].id }), {
      status: 200,
    });
  } catch (error) {
    console.error("Error processing the request:", error);

    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}
