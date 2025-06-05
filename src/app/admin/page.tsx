"use client";
import Link from "next/link";
import { useState } from "react";

const MENU = [
  { key: "users", label: "User Management" },
  { key: "register-course", label: "Course Registration" },
  { key: "courses", label: "Course List" },
  { key: "main", label: "Main Page Management" },
  { key: "payments", label: "Payment History" },
  { key: "tags", label: "Tag Management" },
  { key: "instructors", label: "Instructor Management" },
];

export default function AdminPage() {
  const [selected, setSelected] = useState("users");

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r shadow-sm flex flex-col">
        <div className="p-6 text-2xl font-bold text-[#717f64] border-b">
          Admin
        </div>
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {MENU.map((item) => (
              <li key={item.key}>
                <button
                  className={`w-full text-left px-4 py-2 rounded-lg font-medium transition ${
                    selected === item.key
                      ? "bg-[#717f64] text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                  onClick={() => setSelected(item.key)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      {/* Main Content */}
      <main className="flex-1 p-10">
        {selected === "users" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">User Management</h1>
            <p className="text-gray-600">Manage users here.</p>
          </div>
        )}
        {selected === "register-course" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Course Registration</h1>
            <p className="text-gray-600">Register a new course here.</p>
          </div>
        )}
        {selected === "courses" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Course List</h1>
            <p className="text-gray-600">View and manage all courses.</p>
          </div>
        )}
        {selected === "main" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Main Page Management</h1>
            <p className="text-gray-600">Manage main page content.</p>
          </div>
        )}
        {selected === "payments" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Payment History</h1>
            <p className="text-gray-600">View all payment history.</p>
          </div>
        )}
        {selected === "tags" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Tag Management</h1>
            <p className="text-gray-600">Manage course tags.</p>
          </div>
        )}
        {selected === "instructors" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Instructor Management</h1>
            <p className="text-gray-600">Manage instructors.</p>
          </div>
        )}
      </main>
    </div>
  );
}
