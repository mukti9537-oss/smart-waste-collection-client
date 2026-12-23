"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type Category = { _id: string; name: string; description?: string; image?: string; pricePerKg: number };
type Area = { _id: string; name: string; city: string };
type Selected = { weight: string; description: string; image: string };

const API = process.env.NEXT_PUBLIC_API_URL;

export default function RequestPickupPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [selected, setSelected] = useState<Record<string, Selected>>({});
  const [address, setAddress] = useState("");
  const [areaId, setAreaId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("9 AM - 12 PM");
  const [instructions, setInstructions] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(`${API}/categories/active`).then((r) => r.json()),
      fetch(`${API}/areas`).then((r) => r.json()).catch(() => ({ data: [] })),
    ])
      .then(([catJson, areaJson]) => {
        if (cancelled) return;
        setCategories(catJson.data ?? []);
        const list = (areaJson.data ?? []).filter((a: Area & { isActive?: boolean }) => a.isActive !== false);
        setAreas(list);
        if (list[0]) setAreaId(list[0]._id);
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

  function toggle(cat: Category) {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[cat._id]) delete next[cat._id];
      else next[cat._id] = { weight: "", description: "", image: "" };
      return next;
    });
  }

  const selectedCats = categories.filter((c) => selected[c._id]);
  const estimatedFee = selectedCats.reduce(
    (sum, c) => sum + (Number(selected[c._id].weight) || 0) * c.pricePerKg,
    0,
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (selectedCats.length === 0) return setError("Select at least one waste category.");
    for (const c of selectedCats) {
      if (!Number(selected[c._id].weight) || Number(selected[c._id].weight) <= 0) {
        return setError(`Enter estimated weight for ${c.name}.`);
      }
    }
    if (!address.trim()) return setError("Enter pickup address.");
    if (!areaId) return setError("Select your city or area.");
    if (!date) return setError("Select preferred pickup date.");

    const { data } = await authClient.token();
    const session = await authClient.getSession();
    await fetch(`${API}/users/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data?.token ?? ""}`,
      },
      body: JSON.stringify({
        name: session.data?.user?.name,
        email: session.data?.user?.email,
        phone: (session.data?.user as { phone?: string } | undefined)?.phone,
      }),
    });
    const res = await fetch(`${API}/requests`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data?.token ?? ""}`,
      },
      body: JSON.stringify({
        items: selectedCats.map((c) => ({
          categoryId: c._id,
          estimatedWeight: Number(selected[c._id].weight),
          description: selected[c._id].description || undefined,
          image: selected[c._id].image || undefined,
        })),
        pickupAddress: address,
        areaId,
        preferredDate: date,
        timeSlot,
        instructions: instructions || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) return setError(json.message ?? "Failed to submit request.");
    setSuccess(`Request submitted successfully. Request number: ${json.data?.requestNumber ?? ""}`);
    setTimeout(() => router.push("/dashboard/requests"), 1500);
  }

  const inputClass =
    "w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42]";

  if (loading) return <p className="p-6 text-sm text-white/60">Loading...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">Request Waste Collection</h1>
        <p className="mt-1 text-sm text-white/60">Fill in the sections below to create a new collection request.</p>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-300">{success}</p> : null}

      <section className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-semibold">Step 1: Select Waste Categories</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {categories.map((cat) => (
            <label key={cat._id} className={`flex cursor-pointer gap-3 rounded-2xl border p-4 transition ${selected[cat._id] ? "border-[#c86a42] bg-[#c86a42]/10" : "border-white/10"}`}>
              <input type="checkbox" checked={Boolean(selected[cat._id])} onChange={() => toggle(cat)} className="mt-1 accent-[#c86a42]" />
              <span>
                <span className="block text-sm font-medium">{cat.name}</span>
                <span className="block text-xs text-white/50">{cat.description}</span>
                <span className="block text-xs text-[#e7b48f]">Tk {cat.pricePerKg} / kg</span>
              </span>
            </label>
          ))}
        </div>
      </section>

      {selectedCats.length > 0 ? (
        <section className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <h2 className="font-semibold">Step 2: Enter Estimated Waste Quantity</h2>
          {selectedCats.map((cat) => (
            <div key={cat._id} className="space-y-3 rounded-2xl border border-white/10 p-4">
              <p className="text-sm font-medium">{cat.name} - Tk {cat.pricePerKg} / kg</p>
              <div className="grid gap-3 md:grid-cols-3">
                <input type="number" min="0" step="0.1" className={inputClass} placeholder="Estimated weight (kg)" value={selected[cat._id].weight}
                  onChange={(e) => setSelected({ ...selected, [cat._id]: { ...selected[cat._id], weight: e.target.value } })} required />
                <input className={inputClass} placeholder="Description (optional)" value={selected[cat._id].description}
                  onChange={(e) => setSelected({ ...selected, [cat._id]: { ...selected[cat._id], description: e.target.value } })} />
                <label className="flex cursor-pointer items-center justify-center rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/70 transition hover:bg-white/10">
                  {selected[cat._id].image ? "Image selected" : "Upload waste image (optional)"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const form = new FormData();
                      form.append("image", file);
                      const res = await fetch(
                        `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
                        { method: "POST", body: form },
                      );
                      const json = await res.json();
                      if (json.data?.url) {
                        setSelected({ ...selected, [cat._id]: { ...selected[cat._id], image: json.data.url } });
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
        </section>
      ) : null}

      <section className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-semibold">Step 3: Pickup Information</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <input className={inputClass} placeholder="Pickup address" value={address} onChange={(e) => setAddress(e.target.value)} required />
          <select className={inputClass} value={areaId} onChange={(e) => setAreaId(e.target.value)} required>
            <option value="" className="bg-[#1a1a22]">Select city or area</option>
            {areas.map((a) => (
              <option key={a._id} value={a._id} className="bg-[#1a1a22]">{a.name}, {a.city}</option>
            ))}
          </select>
          <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} required />
          <select className={inputClass} value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
            <option className="bg-[#1a1a22]">9 AM - 12 PM</option>
            <option className="bg-[#1a1a22]">12 PM - 3 PM</option>
            <option className="bg-[#1a1a22]">3 PM - 6 PM</option>
          </select>
          <input className={`${inputClass} md:col-span-2`} placeholder="Additional instructions (optional)" value={instructions} onChange={(e) => setInstructions(e.target.value)} />
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-semibold">Step 4: Review Request</h2>
        {selectedCats.length === 0 ? (
          <p className="text-sm text-white/60">No category selected yet.</p>
        ) : (
          selectedCats.map((cat) => (
            <div key={cat._id} className="flex justify-between text-sm">
              <span>{cat.name} - {selected[cat._id].weight || 0} kg x Tk {cat.pricePerKg}</span>
              <span>Tk {(Number(selected[cat._id].weight) || 0) * cat.pricePerKg}</span>
            </div>
          ))
        )}
        <div className="flex justify-between border-t border-white/10 pt-3 text-sm font-semibold">
          <span>Estimated collection fee</span>
          <span>Tk {estimatedFee}</span>
        </div>
        <p className="text-xs text-white/50">
          Pickup address: {address || "-"} | Preferred date: {date || "-"} | Time: {timeSlot}
        </p>
      </section>

      <button type="submit" className="w-full rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
        Submit Request
      </button>
    </form>
  );
}