"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { useLiveRefetch } from "@/lib/use-live-refetch";

type Item = { categoryName?: string; estimatedWeight?: number };
type CollectionRequest = {
  _id: string;
  requestNumber: string;
  status: string;
  paymentStatus?: string;
  estimatedFee?: number;
  finalFee?: number;
  createdAt?: string;
  preferredDate?: string;
  items?: Item[];
};

const API = process.env.NEXT_PUBLIC_API_URL;
const STATUSES = ["ALL", "PENDING", "ASSIGNED", "SCHEDULED", "AWAITING_PAYMENT", "COMPLETED", "REJECTED", "CANCELLED"];

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("new");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (silent = false) => {
    try {
      const { data } = await authClient.token();
      const res = await fetch(`${API}/requests/my`, {
        headers: { Authorization: `Bearer ${data?.token ?? ""}` },
        cache: "no-store",
      });
      const json = await res.json();
      setRequests(json.data ?? []);
      if (silent) setError("");
    } catch {
      if (!silent) setError("Could not load requests. Is the backend running?");
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useLiveRefetch(() => load(true));

  const filtered = requests
    .filter((r) => r.requestNumber.toLowerCase().includes(search.toLowerCase()))
    .filter((r) => status === "ALL" || r.status === status)
    .sort((a, b) =>
      sort === "new"
        ? new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
        : new Date(a.createdAt ?? 0).getTime() - new Date(b.createdAt ?? 0).getTime(),
    );

  const inputClass =
    "rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42]";

  if (loading) return <p className="p-6 text-sm text-white/60">Loading requests...</p>;

  return (
    <div className="space-y-8 p-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">My Collection Requests</h1>
          <p className="mt-1 text-sm text-white/60">All collection requests created by you.</p>
        </div>
        <Link href="/dashboard/request-pickup" className="rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
          Request Waste Pickup
        </Link>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <input className={`${inputClass} min-w-56 flex-1`} placeholder="Search by request number" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="bg-[#1a1a22]">{s === "ALL" ? "All statuses" : s}</option>
          ))}
        </select>
        <select className={inputClass} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="new" className="bg-[#1a1a22]">Newest first</option>
          <option value="old" className="bg-[#1a1a22]">Oldest first</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-white/60">No requests found.</p>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <div key={r._id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{r.requestNumber}</p>
                  <p className="mt-1 text-xs text-white/50">
                    {(r.items ?? []).map((i) => `${i.categoryName} (${i.estimatedWeight ?? 0} kg)`).join(", ")}
                  </p>
                  <p className="mt-1 text-xs text-white/50">
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ""} | Estimated fee: Tk {r.estimatedFee ?? 0}
                    {r.finalFee ? ` | Final fee: Tk ${r.finalFee}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-[#c86a42]/50 bg-[#c86a42]/10 px-3 py-1 text-xs text-[#e7b48f]">{r.status}</span>
                  <span className="rounded-full border border-white/20 px-3 py-1 text-xs">{r.paymentStatus ?? "UNPAID"}</span>
                  <Link href={`/dashboard/requests/${r._id}`} className="rounded-full border border-white/20 px-4 py-2 text-xs transition hover:bg-white/10">
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}