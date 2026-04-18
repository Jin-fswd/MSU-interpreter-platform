"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Mail,
  MessageCircleMore,
  Search,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { sanitizeRichTextHtml, stripHtmlToText } from "@/lib/rich-text";

type FaqItem = {
  id: number;
  question: string;
  answer: string;
};

type FaqSectionProps = {
  faqs: FaqItem[];
};

export default function FaqSection({ faqs }: FaqSectionProps) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);

  const filteredFaqs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return faqs;
    }

    return faqs.filter((faq) => {
      const question = faq.question.toLowerCase();
      const answer = stripHtmlToText(faq.answer).toLowerCase();
      return (
        question.includes(normalizedQuery) || answer.includes(normalizedQuery)
      );
    });
  }, [faqs, query]);

  useEffect(() => {
    if (filteredFaqs.length === 0) {
      setOpenId(null);
      return;
    }

    if (!filteredFaqs.some((faq) => faq.id === openId)) {
      setOpenId(filteredFaqs[0].id);
    }
  }, [filteredFaqs, openId]);

  return (
    <section className="min-h-screen bg-gradient-to-b from-[#f7fafc] to-white px-4 py-16 md:px-6 md:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-[#232323] md:text-5xl">
            Frequently Asked Questions
          </h1>
        </div>

        <div className="mx-auto mb-8 max-w-2xl">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search for a question"
              className="h-14 rounded-full border-0 bg-white pl-12 pr-4 shadow-sm"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredFaqs.length === 0 ? (
            <div className="rounded-[28px] bg-white px-8 py-12 text-center shadow-sm">
              <p className="text-lg font-medium text-[#232323]">
                No questions matched your search.
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Try a different keyword or contact us directly.
              </p>
            </div>
          ) : (
            filteredFaqs.map((faq) => {
              const isOpen = faq.id === openId;

              return (
                <div
                  key={faq.id}
                  className="overflow-hidden rounded-[28px] bg-white shadow-sm"
                >
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-4 px-6 py-6 text-left md:px-8"
                    onClick={() => setOpenId((current) => (current === faq.id ? null : faq.id))}
                    aria-expanded={isOpen}
                  >
                    <span className="text-lg font-medium text-[#232323] md:text-[1.35rem]">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-6 w-6 shrink-0 text-[#232323]" />
                    ) : (
                      <ChevronDown className="h-6 w-6 shrink-0 text-[#232323]" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 md:px-8 md:pb-8">
                      <div
                        className="faq-answer prose prose-gray max-w-none text-base leading-8 text-[#5b5b5b]"
                        dangerouslySetInnerHTML={{
                          __html: sanitizeRichTextHtml(faq.answer),
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <a
            href="mailto:info@msu.institute"
            className="rounded-[28px] bg-white px-8 py-10 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <Mail className="mx-auto h-10 w-10 text-[#232323]" />
            <h2 className="mt-5 text-2xl font-semibold text-[#232323]">Email Us</h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              Have questions or need assistance? Reach out via email anytime.
            </p>
            <p className="mt-3 text-sm font-medium text-[#717f64]">info@msu.institute</p>
          </a>

          <Link
            href="/contact-us"
            className="rounded-[28px] bg-white px-8 py-10 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <MessageCircleMore className="mx-auto h-10 w-10 text-[#232323]" />
            <h2 className="mt-5 text-2xl font-semibold text-[#232323]">
              Contact Form
            </h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              Need a more detailed response? Send your question through the contact
              page.
            </p>
            <p className="mt-3 text-sm font-medium text-[#717f64]">Open Contact Page</p>
          </Link>
        </div>
      </div>
      <style jsx global>{`
        .faq-answer h1 {
          font-size: 1.5rem;
          font-weight: 700;
          line-height: 1.25;
          margin: 0 0 0.75rem;
        }

        .faq-answer h2 {
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.35;
          margin: 0 0 0.75rem;
        }

        .faq-answer p {
          margin: 0 0 0.85rem;
        }

        .faq-answer ul,
        .faq-answer ol {
          margin: 0 0 0.85rem;
          padding-left: 1.5rem;
        }

        .faq-answer blockquote {
          border-left: 3px solid #d1d5db;
          color: #4b5563;
          margin: 0 0 0.85rem;
          padding-left: 1rem;
        }

        .faq-answer a {
          color: inherit;
          text-decoration: underline;
          text-underline-offset: 2px;
        }
      `}</style>
    </section>
  );
}
