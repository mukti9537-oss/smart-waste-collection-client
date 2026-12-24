"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { useLiveRefetch } from "@/lib/use-live-refetch";

type Item = { categoryName?: string; actualWeight?: number };
type CollectionRequest = {
  _id: string;
  requestNumber: string;
  status: string;
  paymentStatus?: string;
  finalFee?: number;
  estimatedFee?: number;
  createdAt?: string;
  items?: Item[];
};

const API = process.env.NEXT_PUBLIC_API_URL;

export default function CustomerDashboardPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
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
      if (!silent) setError("Could not load dashboard. Is the backend running?");
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useLiveRefetch(() => load(true));

  const totalWaste = requests.reduce(
    (sum, r) => sum + (r.items ?? []).reduce((s, i) => s + (i.actualWeight ?? 0), 0),
    0,
  );
  const totalPaid = requests
    .filter((r) => r.paymentStatus === "PAID")
    .reduce((sum, r) => sum + (r.finalFee ?? 0), 0);

  const cards = [
    { label: "Total Requests", value: requests.length },
    { label: "Pending Requests", value: requests.filter((r) => r.status === "PENDING").length },
    { label: "Scheduled Pickups", value: requests.filter((r) => r.status === "SCHEDULED").length },
    { label: "Completed Collections", value: requests.filter((r) => r.status === "COMPLETED").length },
    { label: "Total Waste Collected", value: `${totalWaste} kg` },
    { label: "Total Amount Paid", value: `Tk ${totalPaid}` },
  ];

  const statuses = ["PENDING", "ASSIGNED", "SCHEDULED", "AWAITING_PAYMENT", "COMPLETED", "REJECTED", "CANCELLED"];

  if (loading) return <p className="p-6 text-sm text-white/60">Loading dashboard...</p>;

  return (
    <div className="space-y-8 p-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Customer Dashboard</h1>
          <p className="mt-1 text-sm text-white/60">Request waste collection, track requests and make payments.</p>
        </div>
        <Link href="/dashboard/request-pickup" className="rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
          Request Waste Pickup
        </Link>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-xs uppercase tracking-wide text-white/50">{card.label}</p>
            <p className="mt-2 text-2xl font-semibold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <h2 className="font-semibold">Recent Collection Requests</h2>
          {requests.length === 0 ? (
            <p className="mt-3 text-sm text-white/60">No requests yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {requests.slice(0, 5).map((r) => (
                <div key={r._id} className="flex items-center justify-between gap-3 rounded-[14px] border border-white/10 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium">{r.requestNumber}</p>
                    <p className="text-xs text-white/50">{(r.items ?? []).map((i) => i.categoryName).join(", ")}</p>
                  </div>
                  <span className="rounded-full border border-white/20 px-3 py-1 text-xs">{r.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <h2 className="font-semibold">Request Status Overview</h2>
          <div className="mt-4 space-y-3">
            {statuses.map((status) => (
              <div key={status} className="flex items-center justify-between text-sm">
                <span className="text-white/70">{status}</span>
                <span className="font-medium">{requests.filter((r) => r.status === status).length}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}