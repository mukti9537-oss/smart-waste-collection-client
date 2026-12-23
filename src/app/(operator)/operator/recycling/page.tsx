"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

type Item = {
  category?: string;
  categoryName?: string;
  actualWeight?: number;
};
type CollectionRequest = {
  _id: string;
  requestNumber: string;
  status: string;
  paymentStatus?: string;
  items?: Item[];
};

const API = process.env.NEXT_PUBLIC_API_URL;

async function authHeaders() {
  const { data } = await authClient.token();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${data?.token ?? ""}`,
  };
}

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [selected, setSelected] = useState<CollectionRequest | null>(null);
  const [rows, setRows] = useState<
    { recyclable: string; nonRecyclable: string; center: string; notes: string; status: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API}/requests/assigned`, { headers: await authHeaders() });
      const json = await res.json();
      setRequests(
        (json.data ?? []).filter(
          (r: CollectionRequest) =>
            r.paymentStatus === "PAID" || ["COLLECTED", "COMPLETED"].includes(r.status),
        ),
      );
    } catch {
      setError("Could not load requests. Is the backend running?");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    authHeaders()
      .then((headers) => fetch(`${API}/requests/assigned`, { headers }).then((r) => r.json()))
      .then((json) => {
        if (cancelled) return;
        setRequests(
          (json.data ?? []).filter(
            (r: CollectionRequest) =>
              r.paymentStatus === "PAID" || ["COLLECTED", "COMPLETED"].includes(r.status),
          ),
        );
      })
      .catch(() => {
        if (!cancelled) setError("Could not load requests. Is the backend running?");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function selectRequest(req: CollectionRequest) {
    setSelected(req);
    setRows(
      (req.items ?? []).map(() => ({
        recyclable: "",
        nonRecyclable: "",
        center: "",
        notes: "",
        status: "PENDING",
      })),
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setError("");
    setSuccess("");

    for (let i = 0; i < (selected.items ?? []).length; i++) {
      const actual = selected.items?.[i].actualWeight ?? 0;
      const total = Number(rows[i].recyclable) + Number(rows[i].nonRecyclable);
      if (total !== actual) {
        return setError(
          `${selected.items?.[i].categoryName}: Recyclable + Non-recyclable must equal actual collected weight (${actual} kg).`,
        );
      }
    }

    const headers = await authHeaders();
    for (let i = 0; i < (selected.items ?? []).length; i++) {
      const item = selected.items?.[i];
      const res = await fetch(`${API}/recycling-records`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          requestId: selected._id,
          categoryId: item?.category,
          categoryName: item?.categoryName,
          actualCollected: item?.actualWeight,
          recyclable: Number(rows[i].recyclable),
          nonRecyclable: Number(rows[i].nonRecyclable),
          recyclingCenter: rows[i].center,
          processingNotes: rows[i].notes,
          processingStatus: rows[i].status,
        }),
      });
      const json = await res.json();
      if (!res.ok) return setError(json.message ?? "Failed to save recycling information.");
    }

    setSuccess("Recycling information saved successfully.");
    load();
  }

  async function markCompleted() {
    if (!selected) return;
    const res = await fetch(`${API}/requests/${selected._id}/status`, {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ status: "COMPLETED" }),
    });
    const json = await res.json();
    if (!res.ok) return setError(json.message ?? "Failed to mark completed.");
    setSuccess("Request marked as COMPLETED.");
    load();
  }

  const inputClass =
    "w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42]";

  if (loading) return <p className="p-6 text-sm text-white/60">Loading recycling...</p>;

  return (
    <div className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">Waste Sorting and Recycling</h1>
        <p className="mt-1 text-sm text-white/60">
          Record how collected waste was processed after successful payment.
        </p>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-300">{success}</p> : null}

      {requests.length === 0 ? (
        <p className="text-sm text-white/60">No paid collected requests yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {requests.map((req) => (
            <button
              key={req._id}
              onClick={() => selectRequest(req)}
              className={`rounded-full border px-4 py-2 text-xs transition ${
                selected?._id === req._id
                  ? "border-[#c86a42] bg-[#c86a42]/15 text-[#e7b48f]"
                  : "border-white/20 text-white hover:bg-white/10"
              }`}
            >
              {req.requestNumber} - {req.status}
            </button>
          ))}
        </div>
      )}

      {selected ? (
        <form onSubmit={handleSave} className="space-y-6 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <h2 className="font-semibold">{selected.requestNumber}</h2>
          {(selected.items ?? []).map((item, i) => (
            <div key={i} className="space-y-3 rounded-2xl border border-white/10 p-4">
              <p className="text-sm font-medium">
                {item.categoryName} - Actual collected: {item.actualWeight ?? 0} kg
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  className={inputClass}
                  placeholder="Recyclable weight (kg)"
                  value={rows[i]?.recyclable ?? ""}
                  onChange={(e) => {
                    const next = [...rows];
                    next[i] = { ...next[i], recyclable: e.target.value };
                    setRows(next);
                  }}
                  required
                />
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  className={inputClass}
                  placeholder="Non-recyclable weight (kg)"
                  value={rows[i]?.nonRecyclable ?? ""}
                  onChange={(e) => {
                    const next = [...rows];
                    next[i] = { ...next[i], nonRecyclable: e.target.value };
                    setRows(next);
                  }}
                  required
                />
                <input
                  className={inputClass}
                  placeholder="Recycling center (optional)"
                  value={rows[i]?.center ?? ""}
                  onChange={(e) => {
                    const next = [...rows];
                    next[i] = { ...next[i], center: e.target.value };
                    setRows(next);
                  }}
                />
                <select
                  className={inputClass}
                  value={rows[i]?.status ?? "PENDING"}
                  onChange={(e) => {
                    const next = [...rows];
                    next[i] = { ...next[i], status: e.target.value };
                    setRows(next);
                  }}
                >
                  <option value="PENDING" className="bg-[#1a1a22]">PENDING</option>
                  <option value="PROCESSED" className="bg-[#1a1a22]">PROCESSED</option>
                </select>
                <input
                  className={`${inputClass} md:col-span-2`}
                  placeholder="Processing notes"
                  value={rows[i]?.notes ?? ""}
                  onChange={(e) => {
                    const next = [...rows];
                    next[i] = { ...next[i], notes: e.target.value };
                    setRows(next);
                  }}
                />
              </div>
            </div>
          ))}
          <button type="submit" className="w-full rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
            Save Recycling Information
          </button>
          <button
            type="button"
            onClick={markCompleted}
            className="w-full rounded-[14px] border border-white/20 px-6 py-3 text-sm text-white transition hover:bg-white/10"
          >
            Mark Request as COMPLETED
          </button>
        </form>
      ) : null}
    </div>
  );
}