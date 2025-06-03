import { stripe } from "@/lib/\bstripe";
import { NextRequest, NextResponse } from "next/server";

interface Item {
  id: string;
  title: string;
  price: number;
}

export async function POST(req: NextRequest) {
  const { items, user_email } = await req.json();

  console.log("from creating session router: ");
  console.log(items);
  console.log(user_email);

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: items.map((item: Item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: item.title,
          },
          unit_amount: item.price * 100,
        },
        quantity: 1,
      })),
      metadata: {
        user_email: user_email,
        course_ids: JSON.stringify(items.map((item: Item) => item.id)),
      },
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/cart`,
    });

    return Response.json({ url: session.url });
  } catch (err) {
    console.error("Stripe error:", err);
    return NextResponse.json(
      { error: "Stripe Checkout failed" },
      { status: 500 }
    );
  }
}
