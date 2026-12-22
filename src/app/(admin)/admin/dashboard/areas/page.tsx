"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

type Area = {
  _id: string;
  name: string;
  city: string;
  description?: string;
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

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    city: "",
    description: "",
    isActive: true,
  });

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API}/areas`);
      const json = await res.json();
      setAreas(json.data ?? []);
    } catch {
      setError("Could not load areas. Is the backend running?");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/areas`)
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled) setAreas(json.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load areas. Is the backend running?");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function startEdit(area: Area) {
    setEditingId(area._id);
    setForm({
      name: area.name,
      city: area.city,
      description: area.description ?? "",
      isActive: area.isActive,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ name: "", city: "", description: "", isActive: true });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const res = await fetch(editingId ? `${API}/areas/${editingId}` : `${API}/areas`, {
      method: editingId ? "PATCH" : "POST",
      headers: await authHeaders(),
      body: JSON.stringify(form),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) return setError(json.message ?? "Failed to save area.");
    cancelEdit();
    load();
  }

  async function toggleActive(area: Area) {
    await fetch(`${API}/areas/${area._id}`, {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ isActive: !area.isActive }),
    });
    load();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`${API}/areas/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    const json = await res.json();
    if (!res.ok) setError(json.message ?? "Failed to delete area.");
    load();
  }

  const inputClass =
    "w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42]";

  return (
    <div className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">Collection Areas</h1>
        <p className="mt-1 text-sm text-white/60">
          Manage service areas. Customers can only request collection from active areas.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:grid-cols-2">
        <input className={inputClass} placeholder="Area name (e.g. Mirpur)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className={inputClass} placeholder="City or district (e.g. Dhaka)" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
        <textarea className={`${inputClass} md:col-span-2`} placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <label className="flex items-center gap-3 text-sm text-white/80 md:col-span-2">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            className="size-4 accent-[#c86a42]"
          />
          Active service area
        </label>
        {error ? <p className="text-sm text-red-300 md:col-span-2">{error}</p> : null}
        <div className="flex gap-3 md:col-span-2">
          <button type="submit" disabled={saving} className="flex-1 rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39] disabled:opacity-60">
            {saving ? "Saving..." : editingId ? "Update Area" : "Add Area"}
          </button>
          {editingId ? (
            <button type="button" onClick={cancelEdit} className="rounded-[14px] border border-white/20 px-6 py-3 text-sm text-white transition hover:bg-white/10">
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-white/60">Loading areas...</p>
      ) : areas.length === 0 ? (
        <p className="text-sm text-white/60">No service areas yet. Add the first one above.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {areas.map((area) => (
            <div key={area._id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{area.name}</h2>
                <span className={`rounded-full px-2.5 py-1 text-xs ${area.isActive ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/50"}`}>
                  {area.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#e7b48f]">{area.city}</p>
              <p className="mt-2 text-sm text-white/60">{area.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => startEdit(area)} className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10">
                  Edit
                </button>
                <button onClick={() => toggleActive(area)} className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10">
                  {area.isActive ? "Deactivate" : "Activate"}
                </button>
                <button onClick={() => handleDelete(area._id)} className="rounded-full border border-red-400/30 px-4 py-2 text-xs text-red-300 transition hover:bg-red-500/10">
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