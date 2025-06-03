"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function SuccessPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const sessionId = searchParams.get("session_id");
    const [valid, setValid] = useState<boolean | null>(null);

    // TODO: Success Page 리디자인. (Skeleton 추가)
    // TODO: Cart 페이지 로컬 스토리지에 Cart 가 없을 경우, 혹은 Cart 안에 아무것도 없을때 카트가 비어있다는 컴포넌트 보여주기.

    useEffect(() => {
        const validateSession = async () => {
            if (!sessionId) {
                router.replace("/cart");
                return;
            }

            const res = await fetch(`/api/checkout/verify?session_id=${sessionId}`);
            if (res.ok) {
                setValid(true);
                localStorage.removeItem("cart");
            } else {
                router.replace("/cart");
            }
        };

        validateSession();
    }, [sessionId]);

    if (valid === null) return <p>Validating...</p>;

    return (
        <div className="text-center py-20">
            <h1 className="text-3xl font-bold">✅ Payment Successful!</h1>
            <p className="mt-4">Thank you for your purchase.</p>
        </div>
    );
}
