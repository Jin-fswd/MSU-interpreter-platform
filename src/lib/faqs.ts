import { z } from "zod";
import {
  isRichTextEmpty,
  normalizeRichTextValue,
  sanitizeRichTextHtml,
} from "@/lib/rich-text";

const faqUpsertSchema = z.object({
  question: z.string().trim().min(1, "Question is required."),
  answer: z
    .string()
    .transform((value) => normalizeRichTextValue(value))
    .refine((value) => !isRichTextEmpty(value), "Answer is required.")
    .transform((value) => sanitizeRichTextHtml(value)),
  sortOrder: z
    .number({
      invalid_type_error: "Sort order must be a number.",
    })
    .int("Sort order must be a whole number.")
    .min(0, "Sort order cannot be negative."),
  isActive: z.boolean(),
});

export class FaqValidationError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "FaqValidationError";
    this.status = status;
  }
}

export function parseFaqUpsertInput(raw: unknown) {
  const parsed = faqUpsertSchema.safeParse(raw);

  if (!parsed.success) {
    throw new FaqValidationError(parsed.error.issues[0]?.message || "Invalid FAQ data.");
  }

  return parsed.data;
}

export function parseFaqId(idParam: string) {
  const id = Number(idParam);

  if (!Number.isInteger(id) || id <= 0) {
    throw new FaqValidationError("Invalid FAQ id.");
  }

  return id;
}
