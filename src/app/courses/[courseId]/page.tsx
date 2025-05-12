'use client';

import { useParams } from "next/navigation";
import cardData from "@/app/mockData";
import Image from "next/image";
import { IoCartOutline } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function CourseDetailPage() {
    const { courseId } = useParams();
    const aCard = cardData.find((data) => data.id === Number(courseId));

    const [isExpanded, setIsExpanded] = useState(false);
    const MAX_LENGTH = 150;

    if (!aCard) return <div>Course not found</div>;

    const shouldTruncate = aCard.description.length > MAX_LENGTH;
    const shownDescription = isExpanded
        ? aCard.description
        : aCard.description.slice(0, MAX_LENGTH) + (shouldTruncate ? "..." : "");

    return (
        <div className="w-full max-w-6xl mx-auto px-4 my-24 text-black">
            <div className="flex flex-col md:flex-row gap-8">
                <div className="shrink-0 w-full md:w-1/2">
                    <div className="relative aspect-[4/3] bg-[#F4F4F2] overflow-hidden">
                        <Image
                            src={aCard.imageSrc}
                            alt={aCard.title}
                            fill
                            className="object-cover"
                        />
                    </div>
                </div>


                <div className="md:w-1/2">
                    <div className="mb-3">
                        <h2 className="text-2xl mb-2">{aCard.title}</h2>
                        <p>Interpreting, NBCMI</p>
                    </div>

                    <div className="mb-3">
                        <p className="text-[#65635F]">
                            91 Total Enrolled • 1 Hour 15 Min Duration
                        </p>
                    </div>

                    <div className="mb-5">
                        <p className="text-[#65635F] whitespace-pre-wrap">{shownDescription}</p>
                        {shouldTruncate && (
                            <button
                                className="text-sm text-[#717F64] mt-2 underline"
                                onClick={() => setIsExpanded(!isExpanded)}
                            >
                                {isExpanded ? "Show Less" : "Show All"}
                            </button>
                        )}
                    </div>
                    <div className="border-b border-b-[#65635F]/40" />
                    <p className="text-xl font-semibold my-4">
                        $ 7.99
                    </p>
                    <Button className="flex items-center w-full bg-[#717F64] hover:bg-[#5F6A52] my-4">
                        <IoCartOutline />
                        ADD TO CART
                    </Button>
                    <p className="text-gray-500 text-sm">Taxes will apply upon checkout</p>
                </div>
            </div>
        </div>
    );
}