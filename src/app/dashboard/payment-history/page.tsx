"use client";
import { useEffect, useState } from "react";

type StripeLog = {
  id: number;
  event_id: string;
  event_type: string;
  createdAt: string;
};

export default function PaymentHistoryPage() {
  const [logs, setLogs] = useState<StripeLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/payment-history")
      .then((res) => res.json())
      .then((data) => {
        setLogs(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-8 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Payment History</h1>
      {loading ? (
        <div className="text-gray-500">Loading...</div>
      ) : logs.length === 0 ? (
        <div className="text-gray-500">No payment history found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-2 text-left">Event ID</th>
                <th className="px-4 py-2 text-left">Event Type</th>
                <th className="px-4 py-2 text-left">Created At</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-t">
                  <td className="px-4 py-2 font-mono text-xs">
                    {log.event_id}
                  </td>
                  <td className="px-4 py-2">{log.event_type}</td>
                  <td className="px-4 py-2">
                    {new Date(log.createdAt).toLocaleString()}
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
