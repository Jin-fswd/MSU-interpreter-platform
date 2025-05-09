"use client";

import Image from "next/image";
import Link from "next/link";

interface HeroSectionProps {
  title: string;
  description: string;
  primaryBtnText: string;
  secondaryBtnText: string;
  imageSrc: string;
}

export default function HeroSection({
  title,
  description,
  primaryBtnText,
  secondaryBtnText,
  imageSrc,
}: HeroSectionProps) {
  return (
    <section className="w-full py-16 bg-[#FAFAFF]">
      <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
        <div className="flex flex-col gap-6">
          <h1 className="text-4xl md:text-6xl font-semibold text-[#171740] leading-tight">
            {title}
          </h1>
          <p className="text-xl md:text-2xl text-[#242464]">{description}</p>
          <div className="flex flex-wrap gap-4 mt-4">
            <Link href="/whats-utip" className="bg-[#717F64] text-white rounded-lg px-6 py-3 font-semibold hover:bg-[#5F6A52] transition-colors">
              {primaryBtnText}
            </Link>
            <button className="bg-[#FAFAFF] text-[#171740] rounded-lg border border-gray-200 px-6 py-3 font-semibold hover:bg-gray-100 transition-colors">
              {secondaryBtnText}
            </button>
          </div>
        </div>
        <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#f6f5fc] to-[#e6e5f6] h-[393px] relative">
          <Image
            src={imageSrc}
            alt="Hero image"
            fill
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
