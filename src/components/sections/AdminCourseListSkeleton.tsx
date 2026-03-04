import { Skeleton } from "@/components/ui/skeleton";

export default function AdminCourseListSkeleton() {
    return (
        <div className="border border-gray-300 bg-white rounded-sm shadow-sm mb-6">
            <div className="flex justify-end px-4 py-3 bg-gray-100 rounded-t-sm">
                <div className="inline-flex rounded-md overflow-hidden border border-gray-200 bg-white shadow-sm">
                    <Skeleton className="h-9 w-32" />
                </div>
            </div>

            {[...Array(3)].map((_, idx) => (
                <div key={idx} className="relative border-t-2 border-gray-200 px-2 py-3 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                        <div className="flex items-start space-x-3 overflow-hidden">
                            <Skeleton className="w-14 h-14 rounded" />
                            <div className="flex-1 min-w-0 space-y-2">
                                <Skeleton className="h-4 w-40" />
                                <Skeleton className="h-3 w-full" />
                            </div>
                        </div>
                        <div className="flex flex-col items-end space-y-2 sm:flex-row sm:items-center sm:space-x-2 sm:space-y-0 ml-2 flex-shrink-0">
                            <Skeleton className="h-8 w-14" />
                            <Skeleton className="h-8 w-8" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
