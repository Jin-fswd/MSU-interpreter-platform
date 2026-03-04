"use client";

import Image from "next/image";

interface QuoteSectionProps {
  quoteText: string;
  authorName: string;
  authorTitle: string;
  authorImageSrc: string;
}

export default function QuoteSection({
  quoteText,
  authorName,
  authorTitle,
  authorImageSrc,
}: QuoteSectionProps) {
  return (
    <section className="w-full py-16 bg-[#FAFAFF]">
      <div className="container mx-auto px-4 text-center">
        <blockquote className="text-3xl md:text-5xl font-semibold text-[#171740] max-w-4xl mx-auto leading-tight">
          &quot;{quoteText}&quot;
        </blockquote>
        <div className="mt-12 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-gray-300 overflow-hidden mb-4">
            <Image
              src={authorImageSrc}
              alt={authorName}
              width={64}
              height={64}
            />
          </div>
          <p className="text-lg font-semibold text-[#242464]">{authorName}</p>
          <p className="text-lg text-[#242464]">{authorTitle}</p>
        </div>
      </div>
    </section>
  );
}
