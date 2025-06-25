import { NextResponse } from "next/server";
import {
  getAllCoursesForAdmin,
  getDeletedCourses,
  getAllCourses,
} from "@/db/queries/courses";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") || "active";

    let courses;

    switch (filter) {
      case "all":
        courses = await getAllCoursesForAdmin();
        break;
      case "deleted":
        courses = await getDeletedCourses();
        break;
      case "active":
      default:
        courses = await getAllCourses();
        break;
    }

    return NextResponse.json({ courses }, { status: 200 });
  } catch (error) {
    console.error("Error fetching courses for admin:", error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}
