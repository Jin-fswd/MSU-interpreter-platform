"use client";

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCoursesByIds } from "@/db/queries/courses";
import { Course } from "@/db/schema";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import CartItemSkeleton from "@/components/sections/CartItemSkeleton";
import { useStripe, useElements, CardElement, Elements } from '@stripe/react-stripe-js';

export default function CartPage() {
    const [items, setItems] = useState<Course[]>();
    // itmes: [
    //     {
    //         "id": 14,
    //         "title": "Program Course",
    //         "description": "The Program Course\r\nThe Program Course\r\nThe Program CourseThe Program CourseThe Program Course\r\nThe Program CourseThe Program Course\r\nThe Program CourseThe Program CourseThe Program CourseThe Program Course\r\nThe Program CourseThe Program CourseThe Program Course\r\nThe Program CourseThe Program Course\r\nThe Program Course\r\nThe Program Course\r\nThe Program Course\r\nThe Program CourseThe Program CourseThe Program Course\r\nThe Program CourseThe Program CourseThe Program CourseThe Program Course",
    //         "shortDescription": "The Program Course\r\nThe Program Course\r\nThe Program CourseThe Program CourseThe Program Course\r\nThe ",
    //         "imageUrl": "/uploads/tt3ilei65ktsx7qmlc99idlsh.jpeg",
    //         "price": 22.99,
    //         "duration": 120,
    //         "total_enrolled": 0
    //     },
    //     {
    //         "id": 16,
    //         "title": "The new Course",
    //         "description": "The new CourseThe new CourseThe new CourseThe new Course\r\nThe new CourseThe new Course\r\nThe new CourseThe new Course\r\nThe new Course\r\nThe new Course\r\nThe new Course\r\nThe new CourseThe new CourseThe new CourseThe new Course\r\nThe new CourseThe new CourseThe new CourseThe new CourseThe new CourseThe new Course\r\nThe new Course\r\nThe new Course\r\nThe new CourseThe new Course\r\nThe new CourseThe new CourseThe new Course\r\nThe new CourseThe new Course\r\nThe new CourseThe new CourseThe new CourseThe new Course\r\nThe new CourseThe new Course\r\nThe new CourseThe new Course\r\nThe new Course\r\nThe new Course",
    //         "shortDescription": "The new CourseThe new CourseThe new CourseThe new Course\r\nThe new CourseThe new Course\r\nThe new Cour",
    //         "imageUrl": "/uploads/qzbj12d49w59dml720henjqzt.jpeg",
    //         "price": 20,
    //         "duration": 120,
    //         "total_enrolled": 0
    //     }
    // ]

    const [totalPrice, setTotalPrice] = useState<number>(0);
    const [isFetchingData, setIsFetchingData] = useState(true);
    const { isAuthenticated, isLoading, user } = useKindeBrowserClient();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated && !isLoading) {
            router.push("/api/auth/login");
        }
    }, [isAuthenticated, isLoading]);

    useEffect(() => {
        const fetchItems = async () => {
            try {
                const cart = localStorage.getItem("cart");
                if (cart) {
                    const cartArr = JSON.parse(cart);
                    const items = await getCoursesByIds(cartArr);

                    const total = items.reduce((sum, item) => sum + item.price, 0);
                    setTotalPrice(Number(total.toFixed(2)));

                    setItems(items);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setIsFetchingData(false);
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

    const handleCheckout = async () => {
        const res = await fetch("/api/checkout/create-checkout-session", {
            method: "POST",
            body: JSON.stringify({
                items: items?.map((item) => ({
                    id: item.id,
                    title: item.title,
                    price: item.price,
                })),
                user_email: user?.email,
            }),
            headers: {
                "Content-Type": "application/json",
            },
        });

        const data = await res.json();

        console.log(data);

        if (data.url) {
            window.location.href = data.url;
        }
    };

    return (
        <div className="flex flex-col md:flex-row max-w-6xl mx-auto px-4 py-4 text-black">
            <aside className="flex flex-col w-full px-3 py-3 md:w-3/4 max-h-screen md:max-h-screen overflow-y-auto">
                <div>
                    <h1 className="text-2xl font-bold mb-4">Your Cart</h1>
                    <div className="flex flex-col gap-4">
                        {isFetchingData
                            ? Array.from({ length: 3 }).map((_, i) => <CartItemSkeleton key={i} />)
                            : items?.map((item: Course) => {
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

                    {isFetchingData ? (
                        <div className="flex flex-col gap-3 w-full shadow-sm px-3 py-3">
                            <Skeleton className="h-6 w-3/4" />
                            <Skeleton className="h-10 w-full rounded-xl" />
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3 w-full shadow-sm px-3 py-3">
                            <h3 className="text-lg">
                                Subtotal ({items?.length} items):
                                <span className="font-semibold">
                                    ${totalPrice}
                                </span>
                            </h3>
                            <button
                                type="submit"
                                className="bg-[#717F64] text-white px-3 py-3 rounded-xl"
                                onClick={handleCheckout}
                            // disabled={isLoading!}
                            >
                                Proceed to Checkout
                            </button>
                        </div>
                    )}
                </div>
            </aside>
        </div >
    );
}