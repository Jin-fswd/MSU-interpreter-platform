"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import Spinner from "@/components/ui/Spinner";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { useRouter } from "next/navigation";
import AddCourse from "@/components/sections/AddCourseSection";

const MENU = [
  { key: "users", label: "User Management" },
  { key: "register-course", label: "Course Registration" },
  { key: "courses", label: "Course List" },
  { key: "main", label: "Main Page Management" },
  { key: "payments", label: "Payment History" },
  { key: "tags", label: "Tag Management" },
  { key: "instructors", label: "Instructor Management" },
];

const ROLE_OPTIONS = ["admin", "instructor", "customer"];

type User = {
  id: number;
  username: string;
  name: string | null;
  email: string;
  role_id: number;
  roleName: string;
  firstname: string;
  lastname: string;
  [key: string]: any;
};

type Role = { id: number; name: string };

function UserSkeleton() {
  return (
    <tr className="border-t animate-pulse">
      <td className="px-4 py-2">
        <div className="h-4 w-24 bg-gray-200 rounded" />
      </td>
      <td className="px-4 py-2">
        <div className="h-4 w-32 bg-gray-200 rounded" />
      </td>
      <td className="px-4 py-2">
        <div className="h-4 w-16 bg-gray-200 rounded" />
      </td>
      <td className="px-4 py-2">
        <div className="h-4 w-12 bg-gray-200 rounded" />
      </td>
    </tr>
  );
}

export default function AdminPage() {
  const { isAuthenticated, isLoading, user } = useKindeBrowserClient();
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();
  const [selected, setSelected] = useState("users");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [sortKey, setSortKey] = useState<string>("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace("/api/auth/login"); // 로그인 페이지로 이동
        return;
      }
      if (user?.email) {
        fetch(`/api/user-role?email=${encodeURIComponent(user.email)}`)
          .then((res) => res.json())
          .then((data) => {
            setUserRole(data.role);
            if (data.role !== "admin") {
              router.replace("/"); // 또는 "/dashboard"
            }
          });
      }
    }
  }, [isLoading, isAuthenticated, user?.email, router]);

  useEffect(() => {
    if (selected === "users") {
      setLoading(true);
      fetch("/api/admin/users")
        .then((res) => res.json())
        .then((data) => {
          setUsers(data);
          setLoading(false);
        });
      fetch("/api/roles")
        .then((res) => res.json())
        .then((data) => setRoles(data));
    }
  }, [selected]);

  useEffect(() => {
    if (user?.email) {
      fetch(`/api/my-courses?email=${encodeURIComponent(user.email)}`)
        .then((res) => res.json())
        .then((data) => setCourses(data));
    }
  }, [user?.email]);

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  }

  const sortedUsers = [...users].sort((a, b) => {
    const aValue = a[sortKey] ?? "";
    const bValue = b[sortKey] ?? "";
    if (typeof aValue === "number" && typeof bValue === "number") {
      return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
    }
    return sortOrder === "asc"
      ? String(aValue).localeCompare(String(bValue))
      : String(bValue).localeCompare(String(aValue));
  });

  if (isLoading || userRole === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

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
            <div className="relative">
              {/* 스켈레톤 테이블 */}
              <div className="overflow-x-auto w-full">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead>
                    <tr className="bg-gray-100">
                      <th
                        className="px-4 py-2 text-left cursor-pointer"
                        onClick={() => handleSort("id")}
                      >
                        ID{" "}
                        {sortKey === "id" && (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th
                        className="px-4 py-2 text-left cursor-pointer"
                        onClick={() => handleSort("firstname")}
                      >
                        First Name{" "}
                        {sortKey === "firstname" &&
                          (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th
                        className="px-4 py-2 text-left cursor-pointer"
                        onClick={() => handleSort("lastname")}
                      >
                        Last Name{" "}
                        {sortKey === "lastname" &&
                          (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th
                        className="px-4 py-2 text-left cursor-pointer"
                        onClick={() => handleSort("email")}
                      >
                        Email{" "}
                        {sortKey === "email" &&
                          (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th
                        className="px-4 py-2 text-left cursor-pointer"
                        onClick={() => handleSort("roleName")}
                      >
                        Role{" "}
                        {sortKey === "roleName" &&
                          (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th className="px-4 py-2 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading
                      ? [...Array(5)].map((_, i) => <UserSkeleton key={i} />)
                      : sortedUsers.map((user) => (
                          <tr key={user.id} className="border-t">
                            <td className="px-4 py-2">{user.id}</td>
                            <td className="px-4 py-2">{user.firstname}</td>
                            <td className="px-4 py-2">{user.lastname}</td>
                            <td className="px-4 py-2">{user.email}</td>
                            <td className="px-4 py-2">
                              <select
                                value={user.role_id}
                                onChange={async (e) => {
                                  const newRoleId = Number(e.target.value);
                                  await fetch(`/api/admin/users`, {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      id: user.id,
                                      role_id: newRoleId,
                                    }),
                                  });
                                  setUsers((prev) =>
                                    prev.map((u) =>
                                      u.id === user.id
                                        ? {
                                            ...u,
                                            role_id: newRoleId,
                                            roleName:
                                              roles.find(
                                                (r) => r.id === newRoleId
                                              )?.name || u.roleName,
                                          }
                                        : u
                                    )
                                  );
                                }}
                                className="border rounded px-2 py-1"
                              >
                                {roles.map((role) => (
                                  <option key={role.id} value={role.id}>
                                    {role.name}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-4 py-2">
                              <button
                                className="px-3 py-1 bg-[#717f64] text-white rounded hover:bg-[#5F6A52] transition"
                                onClick={() => {
                                  console.log("User detail:", user);
                                }}
                              >
                                Detail
                              </button>
                            </td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>
              {/* 스피너 오버레이 */}
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/60 z-10">
                  <Spinner />
                </div>
              )}
            </div>
          </div>
        )}
        {selected === "register-course" && (
          <div>
            <AddCourse />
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
