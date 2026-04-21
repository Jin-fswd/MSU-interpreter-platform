"use client";

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCoursesByIds } from "@/db/queries/courses";
import { Course } from "@/db/schema";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import CartItemSkeleton from "@/components/sections/CartItemSkeleton";
import Image from "next/image";

export default function CartPage() {
  const [items, setItems] = useState<Course[] | null>(null);
  const [isFetchingData, setIsFetchingData] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRefreshingQuote, setIsRefreshingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState("");
  const [discountCodeInput, setDiscountCodeInput] = useState("");
  const [appliedDiscountCode, setAppliedDiscountCode] = useState<string | null>(null);
  const [quote, setQuote] = useState<{
    subtotal: number;
    discount: number;
    total: number;
    appliedDiscount: {
      code: string;
      discountType: "percent" | "fixed";
      discountValue: number;
      courseId: number | null;
    } | null;
  } | null>(null);
  const { isAuthenticated, isLoading, user } = useKindeBrowserClient();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated && !isLoading) {
      router.push("/api/auth/login");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const cart = localStorage.getItem("cart");
        if (cart) {
          const cartArr = JSON.parse(cart);
          const items = await getCoursesByIds(cartArr);
          setItems(items);
        } else {
          setItems([]);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsFetchingData(false);
      }
    };

    fetchItems();
  }, []);

  const fetchQuote = useCallback(
    async (discountCode?: string | null) => {
      if (!items || items.length === 0) {
        setQuote(null);
        return;
      }

      try {
        setIsRefreshingQuote(true);
        setQuoteError("");

        const response = await fetch("/api/checkout/quote", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            courseIds: items.map((item) => item.id),
            discountCode,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error || "Failed to calculate checkout total.");
        }

        setQuote(data);
      } catch (error) {
        console.error("Failed to refresh quote:", error);
        setQuoteError(
          error instanceof Error
            ? error.message
            : "Failed to calculate checkout total."
        );
        setQuote(null);
      } finally {
        setIsRefreshingQuote(false);
      }
    },
    [items]
  );

  useEffect(() => {
    if (items === null) {
      return;
    }

    if (items.length === 0) {
      setQuote(null);
      setAppliedDiscountCode(null);
      return;
    }

    fetchQuote(appliedDiscountCode);
  }, [items, appliedDiscountCode, fetchQuote]);

  const handleCartItemDelete = (id: number) => {
    const cartArr = JSON.parse(localStorage.getItem("cart")!);
    const updatedCart = cartArr.filter((item: number) => item !== id);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    setItems((prev) => {
      if (!prev) return null;
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleApplyDiscount = async () => {
    const normalizedCode = discountCodeInput.trim().toUpperCase();

    if (!normalizedCode) {
      setQuoteError("Enter a discount code first.");
      return;
    }

    try {
      setIsRefreshingQuote(true);
      setQuoteError("");

      const response = await fetch("/api/checkout/quote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          courseIds: items?.map((item) => item.id) ?? [],
          discountCode: normalizedCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to apply discount code.");
      }

      setAppliedDiscountCode(normalizedCode);
      setQuote(data);
    } catch (error) {
      console.error("Failed to apply discount code:", error);
      setQuoteError(
        error instanceof Error
          ? error.message
          : "Failed to apply discount code."
      );
      setAppliedDiscountCode(null);
    } finally {
      setIsRefreshingQuote(false);
    }
  };

  const handleRemoveDiscount = async () => {
    setDiscountCodeInput("");
    setAppliedDiscountCode(null);
    await fetchQuote(null);
  };

  const handleCheckout = async () => {
    try {
      setIsProcessing(true);
      setQuoteError("");

      const res = await fetch("/api/checkout/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({
          courseIds: items?.map((item) => item.id) ?? [],
          discountCode: appliedDiscountCode,
          user_email: user?.email,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to start checkout.");
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Checkout failed:", error);
      setQuoteError(
        error instanceof Error ? error.message : "Failed to start checkout."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isFetchingData && items !== null && items.length === 0) {
    return (
      <div className="w-full h-[50vh] flex flex-col justify-center items-center text-black">
        <h1 className="text-3xl">Your cart is empty</h1>
        <Link
          href="/courses"
          className="mt-4 px-4 py-2 bg-[#717F64] text-white rounded-md hover:bg-[#5d6854]"
        >
          See Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row max-w-6xl mx-auto px-4 py-4 text-black">
      <aside className="flex flex-col w-full px-3 py-3 md:w-3/4 max-h-screen md:max-h-screen overflow-y-auto">
        <div>
          <h1 className="text-2xl font-bold mb-4">Your Cart</h1>
          <div className="flex flex-col gap-4">
            {isFetchingData
              ? Array.from({ length: 3 }).map((_, i) => (
                  <CartItemSkeleton key={i} />
                ))
              : items?.map((item: Course) => {
                  return (
                    <Link key={item.id} href={`/courses/${item.id}`}>
                      <div className="flex gap-4 items-center px-2 py-2 shadow-sm hover:shadow-md">
                        <Image
                          src={item.imageUrl}
                          alt={`${item.title} course image`}
                          width={80}
                          height={80}
                          className="rounded-md"
                        />
                        <div className="flex items-center gap-6 justify-between w-full">
                          <div>
                            <h2 className="text-2xl font-semibold">
                              {item.title}
                            </h2>
                            <p>{item.shortDescription}...</p>
                            <button
                              className="text-[#717F64] text-sm mt-4 hover:underline"
                              onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                handleCartItemDelete(item.id);
                              }}
                            >
                              Delete
                            </button>
                          </div>
                          <p className="text-lg font-semibold mr-2">
                            ${item.price}
                          </p>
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
                Subtotal ({items?.length} items):{" "}
                <span className="font-semibold">
                  ${quote?.subtotal ?? 0}
                </span>
              </h3>

              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  value={discountCodeInput}
                  onChange={(event) => setDiscountCodeInput(event.target.value.toUpperCase())}
                  placeholder="Discount code"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#717f64]"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="rounded-md border border-[#717F64] px-3 py-2 text-sm text-[#717F64] transition hover:bg-[#717F64] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    onClick={handleApplyDiscount}
                    disabled={isRefreshingQuote || !discountCodeInput.trim()}
                  >
                    {isRefreshingQuote ? "Applying..." : "Apply"}
                  </button>
                  {appliedDiscountCode && (
                    <button
                      type="button"
                      className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-100"
                      onClick={handleRemoveDiscount}
                      disabled={isRefreshingQuote}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {quote?.discount ? (
                <>
                  <p className="text-sm text-green-700">
                    Applied code:{" "}
                    <span className="font-semibold">
                      {quote.appliedDiscount?.code}
                    </span>
                  </p>
                  <p className="text-sm">
                    Discount:{" "}
                    <span className="font-semibold text-green-700">
                      -${quote.discount}
                    </span>
                  </p>
                  <p className="text-lg">
                    Total: <span className="font-semibold">${quote.total}</span>
                  </p>
                </>
              ) : (
                <p className="text-lg">
                  Total: <span className="font-semibold">${quote?.total ?? 0}</span>
                </p>
              )}

              {quoteError && (
                <p className="text-sm text-red-600">{quoteError}</p>
              )}

              <button
                type="submit"
                className="bg-[#717F64] text-white px-3 py-3 rounded-xl"
                onClick={handleCheckout}
                disabled={isProcessing || isRefreshingQuote}
              >
                {isProcessing ? "Processing..." : "Proceed to Checkout"}
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
