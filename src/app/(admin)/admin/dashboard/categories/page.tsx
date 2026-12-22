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
  const [form, setForm] = useState({
    name: "",
    description: "",
    image: "",
    examples: "",
    pricePerKg: "",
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

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const res = await fetch(`${API}/categories`, {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({
        name: form.name,
        description: form.description,
        image: form.image,
        examples: form.examples.split(",").map((s) => s.trim()).filter(Boolean),
        pricePerKg: Number(form.pricePerKg),
        isActive: true,
      }),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) return setError(json.message ?? "Failed to add category.");
    setForm({ name: "", description: "", image: "", examples: "", pricePerKg: "" });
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
    await fetch(`${API}/categories/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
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

      <form onSubmit={handleAdd} className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:grid-cols-2">
        <input className={inputClass} placeholder="Category name (e.g. Plastic Waste)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className={inputClass} placeholder="Price per kg (e.g. 30)" type="number" min="0" value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })} required />
        <input className={inputClass} placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <input className={inputClass} placeholder="Examples (comma separated)" value={form.examples} onChange={(e) => setForm({ ...form, examples: e.target.value })} />
        <textarea className={`${inputClass} md:col-span-2`} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        {error ? <p className="text-sm text-red-300 md:col-span-2">{error}</p> : null}
        <button type="submit" disabled={saving} className="rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39] disabled:opacity-60 md:col-span-2">
          {saving ? "Adding..." : "Add Category"}
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-white/60">Loading categories...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat._id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              {cat.image ? 
              <Image width={120} height={90} src={cat.image} alt={cat.name} className="mb-4 h-36 w-full rounded-xl object-cover" /> : null}
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{cat.name}</h2>
                <span className={`rounded-full px-2.5 py-1 text-xs ${cat.isActive ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/50"}`}>
                  {cat.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="mt-2 text-sm text-white/60">{cat.description}</p>
              <p className="mt-2 text-sm text-[#e7b48f]">TK.{cat.pricePerKg} / kg</p>
              <div className="mt-4 flex gap-2">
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
    </div>
  );
}