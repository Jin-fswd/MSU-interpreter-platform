import { Skeleton } from "@/components/ui/skeleton";

export default function CartItemSkeleton() {
    return (
        <div className="flex gap-4 items-center px-2 py-2 shadow-sm">
            <Skeleton className="w-[20%] h-[120px] rounded-md" />
            <div className="flex items-center gap-6 justify-between w-full">
                <div className="flex flex-col gap-2 w-full">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-16 mt-2" />
                </div>
                <Skeleton className="h-6 w-16 mr-2" />
            </div>
        </div>
    );
}
