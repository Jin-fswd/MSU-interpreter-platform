"use client";

import { Suspense } from "react";
import PurchaseSuccessSection from "@/components/sections/PurchaseSuccessSection";

export default function SuccessPage() {
    return (
        <Suspense>
            <PurchaseSuccessSection />
        </ Suspense>
    );
}
