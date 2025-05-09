"use client";

import Image from "next/image";

interface ContentSectionProps {
  title: string;
  description: string;
  imageSrc: string;
  reversed?: boolean;
}

export default function ContentSection({
  title,
  description,
  imageSrc,
  reversed = false,
}: ContentSectionProps) {
  return (
    <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
      <div
        className={`flex flex-col gap-6 ${
          reversed ? "order-2 md:order-1" : ""
        }`}
      >
        <h2 className="text-3xl md:text-4xl font-semibold text-[#171740]">
          {title}
        </h2>
        <p className="text-xl md:text-2xl text-[#242464]">{description}</p>
      </div>
      <div
        className={`rounded-2xl overflow-hidden bg-gradient-to-br from-[#f6f5fc] to-[#e6e5f6] h-[393px] relative ${
          reversed ? "order-1 md:order-2" : ""
        }`}
      >
        <Image
          src={imageSrc}
          alt="Content image"
          fill
          className="object-cover"
        />
      </div>
    </div>
  );
}
