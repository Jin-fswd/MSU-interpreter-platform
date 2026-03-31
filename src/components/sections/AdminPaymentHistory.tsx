"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Spinner from "@/components/ui/Spinner";

interface PaymentRecord {
  id: number;
  event_id: string | null;
  payment_intent_id: string | null;
  user_email: string;
  user_name: string;
  course_title: string;
  amount: number;
  event_type: string;
  created_at: string;
}

interface DebugInfo {
  totalLogs: number;
  eventTypeStats: Array<{
    event_type: string;
    count: number;
    total_amount: number | null;
  }>;
  recentPayments: PaymentRecord[];
  successfulPayments: {
    count: number;
    total_amount: number | null;
  };
  debug: {
    message: string;
    timestamp: string;
  };
}

export default function AdminPaymentHistory() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [availableEventTypes, setAvailableEventTypes] = useState<string[]>([]);
  const [showDebug, setShowDebug] = useState(false);
  const [debugInfo, setDebugInfo] = useState<DebugInfo | null>(null);

  const fetchPaymentHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/payment-history");
      if (response.ok) {
        const data = await response.json();
        setPayments(data);
        console.log("Fetched payments:", data); // 디버그 로그
      }
    } catch (error) {
      console.error("Error fetching payment history:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventTypes = async () => {
    try {
      const response = await fetch(
        "/api/admin/payment-history?eventTypes=true"
      );
      if (response.ok) {
        const eventTypes = await response.json();
        setAvailableEventTypes(eventTypes);
        console.log("Available event types:", eventTypes); // 디버그 로그
      }
    } catch (error) {
      console.error("Error fetching event types:", error);
    }
  };

  const fetchDebugInfo = async () => {
    try {
      const response = await fetch("/api/debug/payment-stats");
      if (response.ok) {
        const data = await response.json();
        setDebugInfo(data);
        console.log("Debug info:", data); // 디버그 로그
      }
    } catch (error) {
      console.error("Error fetching debug info:", error);
    }
  };

  useEffect(() => {
    fetchPaymentHistory();
    fetchEventTypes();
  }, []);

  // 필터링된 결제 내역
  const filteredPayments = payments.filter((payment) => {
    const matchesFilter = filter === "all" || payment.event_type === filter;
    const matchesSearch =
      payment.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.course_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.event_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.payment_intent_id?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // 통계 계산 (개선된 버전)
  const successfulPayments = payments.filter(
    (p) => p.event_type === "checkout.session.completed"
  );
  const totalRevenue = successfulPayments.reduce((sum, payment) => {
    const amount =
      typeof payment.amount === "number"
        ? payment.amount
        : parseFloat(payment.amount) || 0;
    return sum + amount;
  }, 0);

  const totalTransactions = successfulPayments.length;
  const averageOrderValue =
    totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

  console.log("Statistics calculation:", {
    totalPayments: payments.length,
    successfulPayments: successfulPayments.length,
    totalRevenue,
    totalTransactions,
    averageOrderValue,
    samplePayment: payments[0],
  });

  // 이벤트 타입별 색상
  const getEventTypeColor = (eventType: string) => {
    switch (eventType) {
      case "checkout.session.completed":
        return "bg-green-100 text-green-800";
      case "payment_intent.succeeded":
        return "bg-green-100 text-green-800";
      case "payment_intent.payment_failed":
        return "bg-red-100 text-red-800";
      case "payment_intent.created":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Convert event type to English
  const getEventTypeDisplay = (eventType: string) => {
    switch (eventType) {
      case "checkout.session.completed":
        return "Payment Completed";
      case "payment_intent.succeeded":
        return "Payment Succeeded";
      case "invoice.payment_succeeded":
        return "Invoice Payment Succeeded";
      default:
        return eventType;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Payment History Management</h2>
        <div className="flex gap-2">
          <Button
            onClick={() => {
              setShowDebug(!showDebug);
              if (!showDebug) fetchDebugInfo();
            }}
            variant="outline"
            className="text-blue-600 border-blue-600 hover:bg-blue-600 hover:text-white"
          >
            {showDebug ? "디버그 숨기기" : "디버그 정보"}
          </Button>
          <Button
            onClick={fetchPaymentHistory}
            variant="outline"
            className="text-[#717f64] border-[#717f64] hover:bg-[#717f64] hover:text-white"
          >
            새로고침
          </Button>
        </div>
      </div>

      {/* 디버그 정보 */}
      {showDebug && debugInfo && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold mb-3 text-yellow-800">
            디버그 정보
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p>
                <strong>전체 결제 로그:</strong> {debugInfo.totalLogs}
              </p>
              <p>
                <strong>성공한 결제:</strong>{" "}
                {debugInfo.successfulPayments.count}
              </p>
              <p>
                <strong>성공한 결제 총액:</strong> $
                {debugInfo.successfulPayments.total_amount || 0}
              </p>
            </div>
            <div>
              <p>
                <strong>이벤트 타입별 통계:</strong>
              </p>
              {debugInfo.eventTypeStats?.map((stat) => (
                <p key={stat.event_type} className="ml-2">
                  {stat.event_type}: {stat.count}개 (${stat.total_amount || 0})
                </p>
              ))}
            </div>
          </div>
          {debugInfo.recentPayments?.length > 0 && (
            <div className="mt-4">
              <p>
                <strong>최근 결제 샘플:</strong>
              </p>
              <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                {JSON.stringify(debugInfo.recentPayments[0], null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">총 수익</h3>
          <p className="text-2xl font-semibold text-green-600">
            ${totalRevenue.toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">성공한 거래</h3>
          <p className="text-2xl font-semibold text-blue-600">
            {totalTransactions}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">평균 주문 금액</h3>
          <p className="text-2xl font-semibold text-purple-600">
            ${averageOrderValue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* 필터 및 검색 */}
      <div className="bg-white p-4 rounded-lg border mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <input
              type="text"
              placeholder="Search by email, name, course, or event ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#717f64] focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Event Type
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
            >
              <option value="all">All</option>
              {availableEventTypes.map((eventType) => (
                <option key={eventType} value={eventType}>
                  {getEventTypeDisplay(eventType)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 결제 내역 테이블 */}
      {filteredPayments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          {searchTerm || filter !== "all"
            ? "No payment history found for the given search criteria."
            : "No payment history found."}
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Event ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    PaymentIntent ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {payment.event_id || ""}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {payment.payment_intent_id || ""}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {payment.user_name || "N/A"}
                        </div>
                        <div className="text-sm text-gray-500">
                          {payment.user_email || "N/A"}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {payment.course_title || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${payment.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEventTypeColor(
                          payment.event_type
                        )}`}
                      >
                        {getEventTypeDisplay(payment.event_type)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(payment.created_at).toLocaleString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 결과 요약 */}
      <div className="mt-4 text-sm text-gray-600">
        Showing {filteredPayments.length} of {payments.length} payment histories
      </div>
    </div>
  );
}
