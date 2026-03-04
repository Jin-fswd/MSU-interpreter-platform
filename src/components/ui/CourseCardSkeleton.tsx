"use client";

import { Skeleton } from "@/components/ui/skeleton";

export default function CourseCardSkeleton() {
    return (
        <div className="bg-white rounded-2xl overflow-hidden border border-gray-200">
            <div className="relative aspect-video w-full bg-gradient-to-br from-[#f6f5fc] to-[#e6e5f6]">
                <Skeleton className="absolute top-2 left-2 h-8 w-3/5 rounded-sm" />
                <Skeleton className="w-full h-full" />
            </div>

            <div className="p-3 space-y-3">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-3/4" />

                <div className="flex justify-between items-center py-3 border-t">
                    <div className="space-y-1 text-center">
                        <Skeleton className="h-5 w-8 mx-auto" />
                        <Skeleton className="h-3 w-12 mx-auto" />
                    </div>
                    <div className="space-y-1 text-center">
                        <Skeleton className="h-5 w-8 mx-auto" />
                        <Skeleton className="h-3 w-12 mx-auto" />
                    </div>
                    <Skeleton className="h-12 w-12 rounded-full" />
                </div>

                <div className="flex items-center gap-12">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-10 flex-1 rounded-lg" />
                </div>
            </div>
        </div>
    );
}
