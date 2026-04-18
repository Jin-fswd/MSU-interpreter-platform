import { asc, eq } from "drizzle-orm";

import FaqSection from "@/components/sections/FaqSection";
import { db } from "@/lib/db";
import { faqsTable } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const faqs = await db
    .select({
      id: faqsTable.id,
      question: faqsTable.question,
      answer: faqsTable.answer,
    })
    .from(faqsTable)
    .where(eq(faqsTable.is_active, 1))
    .orderBy(asc(faqsTable.sort_order), asc(faqsTable.id));

  return <FaqSection faqs={faqs} />;
}
