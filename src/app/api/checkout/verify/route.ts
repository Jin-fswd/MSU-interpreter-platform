import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/\bstripe";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid") {
      return NextResponse.json({
        success: true,
        courses: session.metadata?.course_ids,
      });
    } else {
      return NextResponse.json({ error: "Not paid" }, { status: 403 });
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Invalid session" }, { status: 400 });
  }
}
