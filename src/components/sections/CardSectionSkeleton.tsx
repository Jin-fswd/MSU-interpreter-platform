'use client';

import { Skeleton } from "@/components/ui/skeleton";

export default function CardSectionSkeleton() {
    return (
        <section className="w-full py-16 bg-white">
            <div className="container mx-auto px-4">
                <div className="text-center mb-10">
                    <Skeleton className="h-8 w-64 mx-auto mb-4" />
                    <Skeleton className="h-5 w-80 mx-auto" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[...Array(3)].map((_, i) => (
                        <div
                            key={i}
                            className="bg-white rounded-2xl overflow-hidden border border-gray-200"
                        >
                            <Skeleton className="w-full h-48 rounded-t-2xl" />
                            <div className="p-4 space-y-4">
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                                <div className="flex items-center justify-between pt-4 border-t">
                                    <Skeleton className="h-6 w-16" />
                                    <Skeleton className="h-10 w-24 rounded-lg" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
