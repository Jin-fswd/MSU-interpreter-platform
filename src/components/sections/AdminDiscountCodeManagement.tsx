"use client";

import { useEffect, useMemo, useState } from "react";

import Spinner from "@/components/ui/Spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type CourseOption = {
  id: number;
  title: string;
};

type DiscountCodeRecord = {
  id: number;
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  course_id: number | null;
  course_title: string | null;
  is_active: boolean;
  redemption_count: number;
  created_at: string;
  updated_at: string;
};

type FormState = {
  code: string;
  discountType: "percent" | "fixed";
  discountValue: string;
  courseId: string;
  isActive: boolean;
};

const DEFAULT_FORM: FormState = {
  code: "",
  discountType: "percent",
  discountValue: "",
  courseId: "",
  isActive: true,
};

export default function AdminDiscountCodeManagement() {
  const [discountCodes, setDiscountCodes] = useState<DiscountCodeRecord[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const sortedCourses = useMemo(
    () => [...courses].sort((left, right) => left.title.localeCompare(right.title)),
    [courses]
  );

  async function fetchData() {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/discount-codes");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to fetch discount codes.");
      }

      setDiscountCodes(data.discountCodes ?? []);
      setCourses(data.courses ?? []);
    } catch (error) {
      console.error("Failed to fetch discount codes:", error);
      setNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Failed to fetch discount codes.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  function resetForm() {
    setForm(DEFAULT_FORM);
    setEditingId(null);
    setShowForm(false);
  }

  function showSuccessMessage(text: string) {
    setNotice({ type: "success", text });
    window.setTimeout(() => setNotice(null), 3000);
  }

  function handleEdit(discountCode: DiscountCodeRecord) {
    setEditingId(discountCode.id);
    setShowForm(true);
    setForm({
      code: discountCode.code,
      discountType: discountCode.discount_type,
      discountValue: String(discountCode.discount_value),
      courseId: discountCode.course_id ? String(discountCode.course_id) : "",
      isActive: discountCode.is_active,
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    try {
      setIsSaving(true);
      const response = await fetch(
        editingId === null
          ? "/api/admin/discount-codes"
          : `/api/admin/discount-codes/${editingId}`,
        {
          method: editingId === null ? "POST" : "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: form.code,
            discountType: form.discountType,
            discountValue: Number(form.discountValue),
            courseId: form.courseId ? Number(form.courseId) : null,
            isActive: form.isActive,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to save discount code.");
      }

      await fetchData();
      resetForm();
      showSuccessMessage(
        editingId === null
          ? "Discount code has been created."
          : "Discount code has been updated."
      );
    } catch (error) {
      console.error("Failed to save discount code:", error);
      setNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Failed to save discount code.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(discountCode: DiscountCodeRecord) {
    const confirmed = window.confirm(
      `Delete discount code ${discountCode.code}? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/discount-codes/${discountCode.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to delete discount code.");
      }

      await fetchData();
      showSuccessMessage("Discount code has been deleted.");
    } catch (error) {
      console.error("Failed to delete discount code:", error);
      setNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Failed to delete discount code.",
      });
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Discount Code Management</h2>
          <p className="text-sm text-gray-600">
            Create reusable discount codes for all courses or one specific course.
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => {
              if (showForm && editingId === null) {
                resetForm();
                return;
              }

              setEditingId(null);
              setShowForm(true);
              setForm(DEFAULT_FORM);
            }}
            className="bg-[#717f64] text-white hover:bg-[#5F6A52]"
          >
            {showForm && editingId === null ? "Close Form" : "New Discount Code"}
          </Button>
          <Button
            variant="outline"
            onClick={fetchData}
            className="border-[#717f64] text-[#717f64] hover:bg-[#717f64] hover:text-white"
          >
            Refresh
          </Button>
        </div>
      </div>

      {notice && (
        <div
          className={`mb-4 rounded-md p-3 text-sm ${
            notice.type === "error"
              ? "bg-red-100 text-red-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {showForm && (
        <div className="mb-6 rounded-lg border bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold">
            {editingId === null ? "Create Discount Code" : "Edit Discount Code"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Code</label>
                <Input
                  value={form.code}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      code: event.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="SPRING20"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Discount Type
                </label>
                <select
                  value={form.discountType}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      discountType: event.target.value as "percent" | "fixed",
                    }))
                  }
                  className="h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#717f64]"
                >
                  <option value="percent">Percent</option>
                  <option value="fixed">Fixed Amount (USD)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Discount Value
                </label>
                <Input
                  type="number"
                  min={form.discountType === "percent" ? "0" : "0.01"}
                  max={form.discountType === "percent" ? "100" : undefined}
                  step={form.discountType === "percent" ? "1" : "0.01"}
                  value={form.discountValue}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      discountValue: event.target.value,
                    }))
                  }
                  placeholder={form.discountType === "percent" ? "20" : "15.00"}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Course Scope
                </label>
                <select
                  value={form.courseId}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      courseId: event.target.value,
                    }))
                  }
                  className="h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#717f64]"
                >
                  <option value="">All Courses</option>
                  {sortedCourses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    isActive: event.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-gray-300"
              />
              Active
            </label>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={isSaving}
                className="bg-[#717f64] text-white hover:bg-[#5F6A52]"
              >
                {isSaving ? "Saving..." : editingId === null ? "Create" : "Save"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={resetForm}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {discountCodes.length === 0 ? (
        <div className="rounded-lg border bg-white py-10 text-center text-gray-500">
          No discount codes created yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Code
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Discount
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Scope
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Uses
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Updated
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {discountCodes.map((discountCode) => (
                <tr key={discountCode.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 font-mono text-sm text-gray-900">
                    {discountCode.code}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    {discountCode.discount_type === "percent"
                      ? `${discountCode.discount_value}%`
                      : `$${discountCode.discount_value.toFixed(2)}`}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    {discountCode.course_title ?? "All Courses"}
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        discountCode.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {discountCode.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    {discountCode.redemption_count}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    {new Date(discountCode.updated_at).toLocaleDateString("en-US")}
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="bg-[#717f64] text-white hover:bg-[#5F6A52]"
                        onClick={() => handleEdit(discountCode)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(discountCode)}
                      >
                        Delete
                      </Button>
                    </div>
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
