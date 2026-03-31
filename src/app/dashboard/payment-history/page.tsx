"use client";
import { useEffect, useState } from "react";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import Link from "next/link";

type StripeLog = {
  id: number;
  event_id: string | null;
  event_type: string;
  createdAt: string;
  amount: number;
  course_title?: string;
};

export default function PaymentHistoryPage() {
  const { user, isAuthenticated } = useKindeBrowserClient();
  const [logs, setLogs] = useState<StripeLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.email) {
      fetch(`/api/payment-history?email=${encodeURIComponent(user.email)}`)
        .then((res) => res.json())
        .then((data) => {
          setLogs(data);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Failed to fetch payment history:", error);
          setLoading(false);
        });
    }
  }, [user?.email]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto p-8 min-h-screen text-center">
        <p>Login is required.</p>
        <Link href="/" className="text-blue-600 underline">
          Go to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-8 min-h-screen">
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="text-blue-600 hover:underline mb-4 inline-block"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold">Payment History</h1>
      </div>

      {loading ? (
        <div className="text-gray-500">Loading...</div>
      ) : logs.length === 0 ? (
        <div className="text-gray-500 text-center py-8">
          No payment history found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg bg-white">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left font-semibold">Date</th>
                <th className="px-4 py-3 text-left font-semibold">Course</th>
                <th className="px-4 py-3 text-left font-semibold">Amount</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {new Date(log.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    {log.course_title || "Course info not available"}
                  </td>
                  <td className="px-4 py-3 font-semibold">${log.amount}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                      {log.event_type === "checkout.session.completed"
                        ? "Payment Completed"
                        : log.event_type}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
