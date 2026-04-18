"use client";
import { useState, useEffect } from "react";
import Spinner from "@/components/ui/Spinner";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { useRouter } from "next/navigation";
import AdminCourseList from "@/components/sections/AdminCourseList";
import AdminCertificateEmailTemplate from "@/components/sections/AdminCertificateEmailTemplate";
import AdminDiscountCodeManagement from "@/components/sections/AdminDiscountCodeManagement";
import AdminFaqManagement from "@/components/sections/AdminFaqManagement";
import AdminLinkedInRecommendations from "@/components/sections/AdminLinkedInRecommendations";
import AdminPaymentHistory from "@/components/sections/AdminPaymentHistory";
import AdminTagManagement from "@/components/sections/AdminTagManagement";
import { Button } from "@/components/ui/button";

const MENU = [
  { key: "users", label: "User Management" },
  { key: "courses", label: "Course Management" },
  { key: "certificates", label: "Certificate Management" },
  { key: "certificate-email", label: "Certificate Email" },
  { key: "main", label: "Main Page Management" },
  { key: "payments", label: "Payment History" },
  { key: "discount-codes", label: "Discount Codes" },
  { key: "faqs", label: "FAQ Management" },
  { key: "tags", label: "Tag Management" },
];

type User = {
  id: number;
  username: string;
  firstname: string | null;
  lastname: string | null;
  email: string;
  languageSpoken?: string | null;
  role_id: number;
  roleName: string;
  [key: string]: string | number | null | undefined;
};

type Role = { id: number; name: string };

type Certificate = {
  id: number;
  user_course_id: number;
  CIN: string;
  certificate_url: string;
  issued_date: string;
  createdAt: string;
  certificate_name?: string | null;
  userName: string;
  userEmail: string;
  courseName: string;
};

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
  const [roles, setRoles] = useState<Role[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [sortKey, setSortKey] = useState<string>("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [userSearch, setUserSearch] = useState("");
  const [certificateSearch, setCertificateSearch] = useState("");
  const [reissuingId, setReissuingId] = useState<number | null>(null);
  const [isReissueModalOpen, setIsReissueModalOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] =
    useState<Certificate | null>(null);
  const [reissueName, setReissueName] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace("/api/auth/login"); // Redirect to login page
        return;
      }
      if (user?.email) {
        fetch(`/api/user-role?email=${encodeURIComponent(user.email)}`)
          .then((res) => res.json())
          .then((data) => {
            setUserRole(data.role);
            if (data.role !== "admin") {
              router.replace("/"); // Redirect to home or dashboard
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
    } else if (selected === "certificates") {
      setLoading(true);
      fetch("/api/admin/certificates")
        .then((res) => res.json())
        .then((data) => {
          setCertificates(data);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Failed to fetch certificates:", error);
          setLoading(false);
        });
    }
  }, [selected]);

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  }

  function openReissueModal(cert: Certificate) {
    setSelectedCertificate(cert);
    setReissueName(cert.certificate_name || "");
    setIsReissueModalOpen(true);
  }

  function closeReissueModal() {
    if (reissuingId) return;
    setIsReissueModalOpen(false);
    setSelectedCertificate(null);
    setReissueName("");
  }

  function openUserModal(targetUser: User) {
    setSelectedUser({ ...targetUser });
    setIsUserModalOpen(true);
  }

  function closeUserModal() {
    if (isSavingUser || isDeletingUser) return;
    setIsUserModalOpen(false);
    setSelectedUser(null);
  }

  async function saveUserDetail() {
    if (!selectedUser) return;

    setIsSavingUser(true);
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedUser.id,
          username: selectedUser.username,
          firstname: selectedUser.firstname ?? "",
          lastname: selectedUser.lastname ?? "",
          email: selectedUser.email,
          languageSpoken: selectedUser.languageSpoken ?? "",
          role_id: selectedUser.role_id,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to update user.");
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === selectedUser.id
            ? {
                ...u,
                username: selectedUser.username,
                firstname: selectedUser.firstname,
                lastname: selectedUser.lastname,
                email: selectedUser.email,
                languageSpoken: selectedUser.languageSpoken,
                role_id: selectedUser.role_id,
                roleName:
                  roles.find((role) => role.id === selectedUser.role_id)?.name ||
                  u.roleName,
              }
            : u
        )
      );

      window.alert("User information has been updated.");
      closeUserModal();
    } catch (error) {
      console.error("Failed to update user:", error);
      window.alert(
        error instanceof Error
          ? error.message
          : "An error occurred while updating user."
      );
    } finally {
      setIsSavingUser(false);
    }
  }

  async function deleteUser() {
    if (!selectedUser) return;
    const confirmed = window.confirm(
      `Delete user ${selectedUser.email}?\nThis will remove enrollments/progress/certificate records for this user.`
    );
    if (!confirmed) return;

    setIsDeletingUser(true);
    try {
      const response = await fetch(`/api/admin/users?id=${selectedUser.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to delete user.");
      }

      setUsers((prev) => prev.filter((u) => u.id !== selectedUser.id));
      window.alert("User has been deleted.");
      closeUserModal();
    } catch (error) {
      console.error("Failed to delete user:", error);
      window.alert(
        error instanceof Error
          ? error.message
          : "An error occurred while deleting user."
      );
    } finally {
      setIsDeletingUser(false);
    }
  }

  async function submitReissue() {
    if (!selectedCertificate) return;

    setReissuingId(selectedCertificate.id);
    try {
      const response = await fetch("/api/admin/certificates", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          certificateId: selectedCertificate.id,
          certificateName: reissueName.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to reissue certificate.");
      }

      setCertificates((prev) =>
        prev.map((item) =>
          item.id === selectedCertificate.id
            ? {
                ...item,
                certificate_url: data.certificateUrl || item.certificate_url,
                issued_date: data.issuedDate || item.issued_date,
                certificate_name:
                  data.certificateName === undefined
                    ? item.certificate_name
                    : data.certificateName,
                userName: data.displayName || item.userName,
              }
            : item
        )
      );

      window.alert("Certificate has been successfully reissued.");
      closeReissueModal();
    } catch (error) {
      console.error("Certificate reissue failed:", error);
      window.alert(
        error instanceof Error
          ? error.message
          : "An error occurred while reissuing the certificate."
      );
    } finally {
      setReissuingId(null);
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

  const normalizedUserSearch = userSearch.trim().toLowerCase();
  const filteredUsers = sortedUsers.filter((item) => {
    if (!normalizedUserSearch) return true;

    const searchableValues = [
      String(item.id),
      item.firstname || "",
      item.lastname || "",
      item.email || "",
      item.roleName || "",
      item.username || "",
    ];

    return searchableValues.some((value) =>
      value.toLowerCase().includes(normalizedUserSearch)
    );
  });

  const normalizedCertificateSearch = certificateSearch.trim().toLowerCase();
  const filteredCertificates = certificates.filter((cert) => {
    if (!normalizedCertificateSearch) return true;

    const searchableValues = [
      cert.CIN,
      cert.userName,
      cert.userEmail,
      cert.courseName,
      cert.certificate_name || "",
      String(cert.id),
    ];

    return searchableValues.some((value) =>
      value.toLowerCase().includes(normalizedCertificateSearch)
    );
  });

  if (isLoading || userRole === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      <aside className="w-full md:w-64 bg-white border-r shadow-sm">
        <div className="p-6 text-2xl font-bold text-[#717f64] border-b">
          Admin
        </div>
        <nav className="p-4">
          <ul className="space-y-2">
            {MENU.map((item) => (
              <li key={item.key}>
                <Button
                  variant={selected === item.key ? "default" : "ghost"}
                  className={`w-full justify-start ${
                    selected === item.key
                      ? "bg-[#717f64] text-white"
                      : "text-gray-700"
                  }`}
                  onClick={() => setSelected(item.key)}
                >
                  {item.label}
                </Button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      {/* Main Content */}
      <main className="flex-1 p-2 md:p-6">
        {selected === "users" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">User Management</h1>
            <div className="mb-4">
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search by ID, name, email, username, or role"
                className="w-full max-w-md rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#717f64]"
              />
              {!loading && (
                <p className="mt-1 text-xs text-gray-500">
                  {filteredUsers.length} result
                  {filteredUsers.length === 1 ? "" : "s"}
                </p>
              )}
            </div>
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
                      : filteredUsers.map((user) => (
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
                                  openUserModal(user);
                                }}
                              >
                                Detail
                              </button>
                            </td>
                          </tr>
                        ))}
                    {!loading && filteredUsers.length === 0 && (
                      <tr className="border-t">
                        <td
                          colSpan={6}
                          className="px-4 py-8 text-center text-sm text-gray-500"
                        >
                          No users found for your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {/* Spinner overlay */}
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/60 z-10">
                  <Spinner />
                </div>
              )}
            </div>
          </div>
        )}
        {selected === "courses" && <AdminCourseList />}
        {selected === "certificates" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Certificate Management</h1>
            <div className="mb-4">
              <input
                type="text"
                value={certificateSearch}
                onChange={(e) => setCertificateSearch(e.target.value)}
                placeholder="Search by CIN, user, email, course, or certificate name"
                className="w-full max-w-md rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#717f64]"
              />
              {!loading && (
                <p className="mt-1 text-xs text-gray-500">
                  {filteredCertificates.length} result
                  {filteredCertificates.length === 1 ? "" : "s"}
                </p>
              )}
            </div>
            <div className="relative">
              <div className="overflow-x-auto w-full">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="px-4 py-2 text-left">ID</th>
                      <th className="px-4 py-2 text-left">CIN</th>
                      <th className="px-4 py-2 text-left">User</th>
                      <th className="px-4 py-2 text-left">Course</th>
                      <th className="px-4 py-2 text-left">Issued Date</th>
                      <th className="px-4 py-2 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading
                      ? [...Array(5)].map((_, i) => <UserSkeleton key={i} />)
                      : filteredCertificates.map((cert) => (
                          <tr key={cert.id} className="border-t">
                            <td className="px-4 py-2">{cert.id}</td>
                            <td className="px-4 py-2 font-mono text-sm">
                              {cert.CIN}
                            </td>
                            <td className="px-4 py-2">
                              <div>
                                <div className="font-medium">
                                  {cert.userName}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {cert.userEmail}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-2">{cert.courseName}</td>
                            <td className="px-4 py-2">
                              {new Date(cert.issued_date).toLocaleDateString(
                                "en-US"
                              )}
                            </td>
                            <td className="px-4 py-2">
                              <div className="flex items-center gap-2">
                                {cert.certificate_url && (
                                  <a
                                    href={cert.certificate_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-1 bg-[#717f64] text-white rounded hover:bg-[#5F6A52] transition text-sm"
                                  >
                                    View Certificate
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openReissueModal(cert)}
                                  disabled={reissuingId === cert.id}
                                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                  {reissuingId === cert.id
                                    ? "Reissuing..."
                                    : "Reissue"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    {!loading && filteredCertificates.length === 0 && (
                      <tr className="border-t">
                        <td
                          colSpan={6}
                          className="px-4 py-8 text-center text-sm text-gray-500"
                        >
                          No certificates found for your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {/* Spinner overlay */}
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/60 z-10">
                  <Spinner />
                </div>
              )}
            </div>
          </div>
        )}
        {selected === "certificate-email" && <AdminCertificateEmailTemplate />}
        {selected === "main" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Main Page Management</h1>
            <AdminLinkedInRecommendations />
          </div>
        )}
        {selected === "payments" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Payment History</h1>
            <AdminPaymentHistory />
          </div>
        )}
        {selected === "discount-codes" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Discount Codes</h1>
            <AdminDiscountCodeManagement />
          </div>
        )}
        {selected === "faqs" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">FAQ Management</h1>
            <AdminFaqManagement />
          </div>
        )}
        {selected === "tags" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">Tag Management</h1>
            <AdminTagManagement />
          </div>
        )}
      </main>

      {isReissueModalOpen && selectedCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-4xl rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold">Reissue Certificate</h2>
                <p className="text-sm text-gray-600">
                  CIN:{" "}
                  <span className="font-mono">{selectedCertificate.CIN}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={closeReissueModal}
                disabled={Boolean(reissuingId)}
                className="rounded px-2 py-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-4 p-5 md:grid-cols-2">
              <div className="space-y-2">
                <div className="text-sm font-medium">Current Certificate</div>
                {selectedCertificate.certificate_url ? (
                  <>
                    <iframe
                      src={selectedCertificate.certificate_url}
                      title={`Certificate preview ${selectedCertificate.CIN}`}
                      className="h-[420px] w-full rounded border"
                    />
                    <a
                      href={selectedCertificate.certificate_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-sm text-blue-600 hover:underline"
                    >
                      Open current certificate in a new tab
                    </a>
                  </>
                ) : (
                  <div className="rounded border border-dashed p-4 text-sm text-gray-600">
                    No existing certificate file URL found.
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <div className="text-sm font-medium">User</div>
                  <div className="text-sm text-gray-700">
                    {selectedCertificate.userName}
                  </div>
                  <div className="text-sm text-gray-500">
                    {selectedCertificate.userEmail}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium">Course</div>
                  <div className="text-sm text-gray-700">
                    {selectedCertificate.courseName}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reissueName"
                    className="mb-1 block text-sm font-medium"
                  >
                    Certificate Name (English letters, numbers, spaces)
                  </label>
                  <input
                    id="reissueName"
                    type="text"
                    value={reissueName}
                    onChange={(e) => setReissueName(e.target.value)}
                    placeholder="Leave blank to use default naming logic"
                    className="w-full rounded border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
                    disabled={Boolean(reissuingId)}
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeReissueModal}
                    disabled={Boolean(reissuingId)}
                    className="rounded border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={submitReissue}
                    disabled={Boolean(reissuingId)}
                    className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {reissuingId ? "Reissuing..." : "Reissue Certificate"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isUserModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold">User Detail</h2>
                <p className="text-sm text-gray-600">ID: {selectedUser.id}</p>
              </div>
              <button
                type="button"
                onClick={closeUserModal}
                disabled={isSavingUser || isDeletingUser}
                className="rounded px-2 py-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-4 p-5 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">Username</label>
                <input
                  type="text"
                  value={selectedUser.username}
                  onChange={(e) =>
                    setSelectedUser((prev) =>
                      prev ? { ...prev, username: e.target.value } : prev
                    )
                  }
                  className="w-full rounded border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
                  disabled={isSavingUser || isDeletingUser}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Email</label>
                <input
                  type="email"
                  value={selectedUser.email}
                  onChange={(e) =>
                    setSelectedUser((prev) =>
                      prev ? { ...prev, email: e.target.value } : prev
                    )
                  }
                  className="w-full rounded border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
                  disabled={isSavingUser || isDeletingUser}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">First Name</label>
                <input
                  type="text"
                  value={selectedUser.firstname ?? ""}
                  onChange={(e) =>
                    setSelectedUser((prev) =>
                      prev ? { ...prev, firstname: e.target.value } : prev
                    )
                  }
                  className="w-full rounded border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
                  disabled={isSavingUser || isDeletingUser}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Last Name</label>
                <input
                  type="text"
                  value={selectedUser.lastname ?? ""}
                  onChange={(e) =>
                    setSelectedUser((prev) =>
                      prev ? { ...prev, lastname: e.target.value } : prev
                    )
                  }
                  className="w-full rounded border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
                  disabled={isSavingUser || isDeletingUser}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Language</label>
                <input
                  type="text"
                  value={selectedUser.languageSpoken ?? ""}
                  onChange={(e) =>
                    setSelectedUser((prev) =>
                      prev ? { ...prev, languageSpoken: e.target.value } : prev
                    )
                  }
                  className="w-full rounded border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
                  disabled={isSavingUser || isDeletingUser}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Role</label>
                <select
                  value={selectedUser.role_id}
                  onChange={(e) =>
                    setSelectedUser((prev) =>
                      prev ? { ...prev, role_id: Number(e.target.value) } : prev
                    )
                  }
                  className="w-full rounded border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400"
                  disabled={isSavingUser || isDeletingUser}
                >
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between border-t px-5 py-4">
              <button
                type="button"
                onClick={deleteUser}
                disabled={isSavingUser || isDeletingUser}
                className="rounded bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-60"
              >
                {isDeletingUser ? "Deleting..." : "Delete User"}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeUserModal}
                  disabled={isSavingUser || isDeletingUser}
                  className="rounded border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveUserDetail}
                  disabled={isSavingUser || isDeletingUser}
                  className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {isSavingUser ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
