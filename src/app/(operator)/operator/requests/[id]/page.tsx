"use client";

import { use, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

type Item = {
  categoryName?: string;
  estimatedWeight?: number;
  actualWeight?: number;
};
type CollectionRequest = {
  _id: string;
  requestNumber: string;
  status: string;
  pickupAddress?: string;
  preferredDate?: string;
  instructions?: string;
  scheduledDate?: string;
  customerId?: { name?: string; email?: string; phone?: string } | string;
  items?: Item[];
};

const API = process.env.NEXT_PUBLIC_API_URL;
const TIME_SLOTS = ["9 AM - 11 AM", "11 AM - 1 PM", "2 PM - 4 PM", "4 PM - 6 PM"];

async function authHeaders() {
  const { data } = await authClient.token();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${data?.token ?? ""}`,
  };
}

export default function OperatorRequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [weights, setWeights] = useState<string[]>([]);
  const [proofImage, setProofImage] = useState("");
  const [notes, setNotes] = useState("");
  const [collectionDate, setCollectionDate] = useState("");

  async function load() {
    const res = await fetch(`${API}/requests/${id}`, { headers: await authHeaders() });
    const json = await res.json();
    setRequest(json.data ?? null);
    setWeights((json.data?.items ?? []).map((item: Item) => String(item.actualWeight ?? "")));
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;
    authHeaders()
      .then((headers) => fetch(`${API}/requests/${id}`, { headers }).then((r) => r.json()))
      .then((json) => {
        if (cancelled) return;
        setRequest(json.data ?? null);
        setWeights((json.data?.items ?? []).map((item: Item) => String(item.actualWeight ?? "")));
      })
      .catch(() => {
        if (!cancelled) setError("Could not load request. Is the backend running?");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function confirmSchedule(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const res = await fetch(`${API}/requests/${id}/status`, {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({
        status: "SCHEDULED",
        scheduledDate: scheduleDate,
        scheduledTimeSlot: timeSlot,
      }),
    });
    const json = await res.json();
    if (!res.ok) return setError(json.message ?? "Failed to confirm schedule.");
    setSuccess("Pickup schedule confirmed. Status: SCHEDULED.");
    load();
  }

  async function recordCollection(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const actualWeights = weights.map((w) => Number(w));
    if (actualWeights.some((w) => !w || w <= 0)) {
      return setError("Enter actual weight for every category.");
    }
    const res = await fetch(`${API}/requests/${id}/status`, {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({
        status: "COLLECTED",
        actualWeights,
        proofImage,
        collectionNotes: notes,
        collectionDate,
      }),
    });
    const json = await res.json();
    if (!res.ok) return setError(json.message ?? "Failed to record collection.");
    setSuccess("Collection recorded. Status: COLLECTED.");
    load();
  }

  const inputClass =
    "w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42] [color-scheme:dark]";

  if (loading) return <p className="p-6 text-sm text-white/60">Loading request...</p>;
  if (!request) return <p className="p-6 text-sm text-red-300">{error || "Request not found."}</p>;

  const customer =
    request.customerId && typeof request.customerId === "object" ? request.customerId : null;

  return (
    <div className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">{request.requestNumber}</h1>
        <p className="mt-1 text-sm text-white/60">Status: {request.status}</p>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-300">{success}</p> : null}

      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="mb-4 font-semibold">Request Information</h2>
        <div className="space-y-2 text-sm text-white/70">
          <p>Customer: {customer?.name ?? "Customer"}</p>
          {customer?.email ? <p>Email: {customer.email}</p> : null}
          {customer?.phone ? <p>Phone: {customer.phone}</p> : null}
          <p>Pickup address: {request.pickupAddress}</p>
          <p>
            Preferred pickup date:{" "}
            {request.preferredDate ? new Date(request.preferredDate).toLocaleDateString() : "-"}
          </p>
          <p>Customer instructions: {request.instructions || "None"}</p>
          <p className="pt-2 font-medium text-white">Selected waste categories:</p>
          {(request.items ?? []).map((item, i) => (
            <p key={i}>
              {item.categoryName} - Estimated {item.estimatedWeight} kg
              {item.actualWeight ? ` - Actual ${item.actualWeight} kg` : ""}
            </p>
          ))}
        </div>
      </div>

      <form onSubmit={confirmSchedule} className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-semibold">Confirm Pickup Schedule</h2>
        <input type="date" className={inputClass} value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} required />
        <select className={inputClass} value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
          {TIME_SLOTS.map((slot) => (
            <option key={slot} value={slot} className="bg-[#1a1a22]">
              {slot}
            </option>
          ))}
        </select>
        <button type="submit" className="w-full rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
          Save Schedule
        </button>
      </form>

      <form onSubmit={recordCollection} className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-semibold">Record Waste Collection</h2>
        {(request.items ?? []).map((item, i) => (
          <input
            key={i}
            type="number"
            min="0"
            step="0.1"
            className={inputClass}
            placeholder={`Actual weight (kg) - ${item.categoryName}`}
            value={weights[i] ?? ""}
            onChange={(e) => {
              const next = [...weights];
              next[i] = e.target.value;
              setWeights(next);
            }}
            required
          />
        ))}
        <input className={inputClass} placeholder="Collection proof image URL (optional)" value={proofImage} onChange={(e) => setProofImage(e.target.value)} />
        <input className={inputClass} placeholder="Collection notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <input type="date" className={inputClass} value={collectionDate} onChange={(e) => setCollectionDate(e.target.value)} required />
        <button type="submit" className="w-full rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
          Save Collection
        </button>
      </form>
    </div>
  );
}