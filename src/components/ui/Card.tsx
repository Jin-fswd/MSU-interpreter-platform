"use client";

import Image from "next/image";
import Link from 'next/link';

interface CardProps {
  title: string;
  description: string;
  buttonText: string;
  imageSrc: string;
  id: number;
  isNew?: boolean;
  price?: number;
}

export default function Card({
  title,
  description,
  buttonText,
  imageSrc,
  id,
  price,
  isNew = false,
}: CardProps) {
  const MAX_LENGTH = 100;

  const shouldTruncate = description.length > MAX_LENGTH;
  const shortDescription = description.slice(0, MAX_LENGTH) + (shouldTruncate ? "..." : "");

  return (
    <Link href={`/courses/${id}`}>
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="relative h-[198px]">
          {isNew && (
            <div className="absolute top-2 left-2 z-10">
              <span className="bg-[#FCAF3B] text-[#171740] text-sm px-3 py-1 rounded-lg">
                NEW
              </span>
            </div>
          )}
          <div className="w-full h-full bg-gradient-to-br from-[#f6f5fc] to-[#e6e5f6]">
            <Image
              src={imageSrc}
              alt={title}
              fill
              className="object-cover rounded-t-2xl"
            />
          </div>
        </div>
        <div className="p-4">
          <h3 className="text-2xl font-semibold text-[#171740] mb-2">{title}</h3>
          <p className="text-[#242464] mb-6">{shortDescription}</p>

          <div className="flex items-center gap-12">
            {price !== undefined && (
              <span className="text-lg font-medium text-[#171740]">${price}</span>
            )}
            <button className="flex-1 bg-[#717F64] text-white rounded-lg px-6 py-3 font-semibold hover:bg-[#5F6A52] transition-colors">
              {buttonText}
            </button>
          </div>
        </div>

      </div>
    </Link>
  );
}
