"use client";

import { useEffect, useState } from "react";

import Spinner from "@/components/ui/Spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { createShortTextPreview } from "@/lib/rich-text";

type FaqRecord = {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type FormState = {
  question: string;
  answer: string;
  sortOrder: string;
  isActive: boolean;
};

const DEFAULT_FORM: FormState = {
  question: "",
  answer: "",
  sortOrder: "0",
  isActive: true,
};

export default function AdminFaqManagement() {
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function fetchData() {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/faqs");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to fetch FAQs.");
      }

      setFaqs(data.faqs ?? []);
    } catch (error) {
      console.error("Failed to fetch FAQs:", error);
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to fetch FAQs.",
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

  function handleEdit(faq: FaqRecord) {
    setEditingId(faq.id);
    setShowForm(true);
    setForm({
      question: faq.question,
      answer: faq.answer,
      sortOrder: String(faq.sort_order),
      isActive: faq.is_active,
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    try {
      setIsSaving(true);

      const response = await fetch(
        editingId === null ? "/api/admin/faqs" : `/api/admin/faqs/${editingId}`,
        {
          method: editingId === null ? "POST" : "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: form.question,
            answer: form.answer,
            sortOrder: Number(form.sortOrder),
            isActive: form.isActive,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to save FAQ.");
      }

      await fetchData();
      resetForm();
      showSuccessMessage(
        editingId === null ? "FAQ has been created." : "FAQ has been updated."
      );
    } catch (error) {
      console.error("Failed to save FAQ:", error);
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to save FAQ.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(faq: FaqRecord) {
    const confirmed = window.confirm(
      `Delete FAQ "${faq.question}"? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/faqs/${faq.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to delete FAQ.");
      }

      await fetchData();
      showSuccessMessage("FAQ has been deleted.");
    } catch (error) {
      console.error("Failed to delete FAQ:", error);
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to delete FAQ.",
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
          <h2 className="text-xl font-semibold">FAQ Management</h2>
          <p className="text-sm text-gray-600">
            Add, edit, reorder, and hide frequently asked questions.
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
            {showForm && editingId === null ? "Close Form" : "New FAQ"}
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
            {editingId === null ? "Create FAQ" : "Edit FAQ"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Question</label>
              <Input
                value={form.question}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    question: event.target.value,
                  }))
                }
                placeholder="Enter the FAQ question"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Answer</label>
              <RichTextEditor
                value={form.answer}
                onChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    answer: value,
                  }))
                }
                placeholder="Enter the answer"
                minHeightClassName="min-h-[220px]"
                footer={
                  <p className="text-xs text-gray-500">
                    The FAQ answer supports formatted text, lists, links, and headings.
                  </p>
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Sort Order</label>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={form.sortOrder}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      sortOrder: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <label className="mt-7 flex items-center gap-2 text-sm text-gray-700">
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
                Visible on site
              </label>
            </div>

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

      {faqs.length === 0 ? (
        <div className="rounded-lg border bg-white py-10 text-center text-gray-500">
          No FAQs created yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Order
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Question
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Status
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
              {faqs.map((faq) => (
                <tr key={faq.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 text-sm text-gray-700">{faq.sort_order}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    <div className="font-medium">{faq.question}</div>
                    <p className="mt-1 max-w-3xl text-xs text-gray-500">
                      {createShortTextPreview(faq.answer, 180)}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        faq.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {faq.is_active ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    {new Date(faq.updated_at).toLocaleDateString("en-US")}
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="bg-[#717f64] text-white hover:bg-[#5F6A52]"
                        onClick={() => handleEdit(faq)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(faq)}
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
