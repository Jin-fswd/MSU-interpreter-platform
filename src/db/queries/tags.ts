"use server";

import { db } from "@/lib/db";
import { tagsTable } from "../schema";

export async function getTags() {
  try {
    const tags = await db.select().from(tagsTable);

    return tags;
  } catch (error) {
    console.error("Error fetching rooms", error);
    return [];
  }
}
