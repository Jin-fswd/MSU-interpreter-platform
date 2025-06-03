"use client";

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCoursesByIds } from "@/db/queries/courses";
import { Course } from "@/db/schema";
import Link from "next/link";

export default function CartPage() {
    const [items, setItems] = useState<Course[]>();
    const [totalPrice, setTotalPrice] = useState<number>(0);
    const { isAuthenticated, isLoading } = useKindeBrowserClient();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated && !isLoading) {
            router.push("/api/auth/login");
        }
    }, [isAuthenticated, isLoading]);

    useEffect(() => {
        const fetchItems = async () => {
            const cart = localStorage.getItem("cart");
            if (cart) {
                const cartArr = JSON.parse(cart);
                const items = await getCoursesByIds(cartArr);

                const total = items.reduce((sum, item) => sum + item.price, 0);
                setTotalPrice(Number(total.toFixed(2)));

                setItems(items);
            }
        };

        fetchItems();
    }, []);


    const handleCartItemDelete = (id: number) => {
        const cartArr = JSON.parse(localStorage.getItem("cart")!);
        const updatedCart = cartArr.filter((item: number) => item !== id);
        localStorage.setItem("cart", JSON.stringify(updatedCart));
        setItems((prev) => prev?.filter((item) => item.id !== id));
    }

    const handleCheckout = () => {

    }

    if (isLoading) {
        // 나중에 Skeleton으로 대체.
        return null;
    }

    return (
        <div className="flex flex-col md:flex-row max-w-6xl mx-auto px-4 py-4 text-black">
            <aside className="flex flex-col w-full px-3 py-3 md:w-3/4 max-h-screen md:max-h-screen overflow-y-auto">
                <div>
                    <h1 className="text-2xl font-bold mb-4">Your Cart</h1>
                    <div className="flex flex-col gap-4">
                        {items?.map((item: Course) => {
                            return (
                                <Link
                                    href={`/courses/${item.id}`}
                                >
                                    <div className="flex gap-4 items-center px-2 py-2 shadow-sm hover:shadow-md">
                                        <img
                                            src={item.imageUrl}
                                            width="20%"
                                            className="rounded-md"
                                        />
                                        <div className="flex items-center gap-6 justify-between w-full">
                                            <div>
                                                <h2 className="text-2xl font-semibold">{item.title}</h2>
                                                <p>{item.shortDescription}...</p>
                                                <button
                                                    className="text-[#717F64] text-sm mt-4 hover:underline"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        e.preventDefault();
                                                        handleCartItemDelete(item.id)
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                            <p className="text-lg font-semibold mr-2">${item.price}</p>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </aside>
            <aside className="flex flex-col w-full px-3 py-3 md:w-1/4 max-h-screen md:max-h-screen overflow-y-auto">
                <div>
                    <h1 className="text-2xl font-bold mb-4">Summary</h1>
                    <div className="flex flex-col gap-3 w-full shadow-sm px-3 py-3">
                        <h3 className="text-lg">
                            Subtotal ({items?.length} items):
                            <span className="font-semibold">
                                ${totalPrice}
                            </span>
                        </h3>
                        <button
                            className="bg-[#717F64] text-white px-3 py-3 rounded-xl"
                            onClick={handleCheckout}
                        >
                            Proceed to Checkout
                        </button>
                    </div>
                </div>
            </aside>
        </div >
    );
}