"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";

type Category = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  examples?: string[];
  pricePerKg: number;
  isActive: boolean;
};

const API = process.env.NEXT_PUBLIC_API_URL;

async function authHeaders() {
  const { data } = await authClient.token();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${data?.token ?? ""}`,
  };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [details, setDetails] = useState<Category | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    image: "",
    examples: "",
    pricePerKg: "",
    isActive: true,
  });

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API}/categories`);
      const json = await res.json();
      setCategories(json.data ?? []);
    } catch {
      setError("Could not load categories. Is the backend running?");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/categories`)
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled) setCategories(json.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load categories. Is the backend running?");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
        { method: "POST", body: formData },
      );
      const json = await res.json();
      if (!res.ok || !json.data?.url) throw new Error("Upload failed");
      setForm((prev) => ({ ...prev, image: json.data.url }));
    } catch {
      setError("Image upload failed. Check the ImageBB API key.");
    }
    setUploading(false);
  }

  function startEdit(cat: Category) {
    setEditingId(cat._id);
    setForm({
      name: cat.name,
      description: cat.description ?? "",
      image: cat.image ?? "",
      examples: (cat.examples ?? []).join(", "),
      pricePerKg: String(cat.pricePerKg),
      isActive: cat.isActive,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ name: "", description: "", image: "", examples: "", pricePerKg: "", isActive: true });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const payload = {
      name: form.name,
      description: form.description,
      image: form.image,
      examples: form.examples.split(",").map((s) => s.trim()).filter(Boolean),
      pricePerKg: Number(form.pricePerKg),
      isActive: form.isActive,
    };
    const res = await fetch(
      editingId ? `${API}/categories/${editingId}` : `${API}/categories`,
      {
        method: editingId ? "PATCH" : "POST",
        headers: await authHeaders(),
        body: JSON.stringify(payload),
      },
    );
    const json = await res.json();
    setSaving(false);
    if (!res.ok) return setError(json.message ?? "Failed to save category.");
    cancelEdit();
    load();
  }

  async function toggleActive(cat: Category) {
    await fetch(`${API}/categories/${cat._id}`, {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    load();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`${API}/categories/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    const json = await res.json();
    if (!res.ok) setError(json.message ?? "Failed to delete category.");
    load();
  }

  const inputClass =
    "w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42]";

  return (
    <div className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">Waste Categories</h1>
        <p className="mt-1 text-sm text-white/60">Add and manage waste categories for customers.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:grid-cols-2">
        <input className={inputClass} placeholder="Category name (e.g. Plastic Waste)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className={inputClass} placeholder="Price per kg (e.g. 30)" type="number" min="0" value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })} required />
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center justify-center rounded-[14px] border border-dashed border-white/25 bg-white/[0.04] px-4 py-3 text-sm text-white/80 transition hover:bg-white/10">
            {uploading ? "Uploading image..." : form.image ? "Image uploaded - change image" : "Upload image from device"}
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
          {form.image ? <Image width={80} height={112} src={form.image} alt="Preview" className="h-28 w-full rounded-xl object-cover" /> : null}
        </div>
        <input className={inputClass} placeholder="Examples (comma separated)" value={form.examples} onChange={(e) => setForm({ ...form, examples: e.target.value })} />
        <textarea className={`${inputClass} md:col-span-2`} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <label className="flex items-center gap-3 text-sm text-white/80 md:col-span-2">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            className="size-4 accent-[#c86a42]"
          />
          Active category (visible in customer requests)
        </label>
        {error ? <p className="text-sm text-red-300 md:col-span-2">{error}</p> : null}
        <div className="flex gap-3 md:col-span-2">
          <button type="submit" disabled={saving || uploading} className="flex-1 rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39] disabled:opacity-60">
            {saving ? "Saving..." : editingId ? "Update Category" : "Add Category"}
          </button>
          {editingId ? (
            <button type="button" onClick={cancelEdit} className="rounded-[14px] border border-white/20 px-6 py-3 text-sm text-white transition hover:bg-white/10">
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-white/60">Loading categories...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat._id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              {cat.image ? <Image width={144} height={144} src={cat.image} alt={cat.name} className="mb-4 h-36 w-full rounded-xl object-cover" /> : null}
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{cat.name}</h2>
                <span className={`rounded-full px-2.5 py-1 text-xs ${cat.isActive ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/50"}`}>
                  {cat.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="mt-2 text-sm text-white/60">{cat.description}</p>
              <p className="mt-2 text-sm text-[#e7b48f]">Tk {cat.pricePerKg} / kg</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => setDetails(cat)} className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10">
                  View Details
                </button>
                <button onClick={() => startEdit(cat)} className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10">
                  Edit
                </button>
                <button onClick={() => toggleActive(cat)} className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10">
                  {cat.isActive ? "Deactivate" : "Activate"}
                </button>
                <button onClick={() => handleDelete(cat._id)} className="rounded-full border border-red-400/30 px-4 py-2 text-xs text-red-300 transition hover:bg-red-500/10">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {details ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6" onClick={() => setDetails(null)}>
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1a1a22] p-6" onClick={(e) => e.stopPropagation()}>
            {details.image ? <Image width={192} height={192} src={details.image} alt={details.name} className="mb-4 h-48 w-full rounded-xl object-cover" /> : null}
            <h2 className="text-xl font-semibold">{details.name}</h2>
            <p className="mt-2 text-sm text-white/70">{details.description}</p>
            <p className="mt-3 text-sm text-[#e7b48f]">Tk {details.pricePerKg} / kg</p>
            <p className="mt-2 text-sm text-white/60">
              Examples: {(details.examples ?? []).join(", ") || "None"}
            </p>
            <p className="mt-2 text-sm text-white/60">
              Status: {details.isActive ? "Active" : "Inactive"}
            </p>
            <button onClick={() => setDetails(null)} className="mt-5 w-full rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}