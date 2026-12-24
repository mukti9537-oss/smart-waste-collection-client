"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { useLiveRefetch } from "@/lib/use-live-refetch";

type Item = {
  categoryName?: string;
  estimatedWeight?: number;
};
type CollectionRequest = {
  _id: string;
  requestNumber: string;
  status: string;
  pickupAddress?: string;
  preferredDate?: string;
  customerId?: { name?: string } | string;
  items?: Item[];
};

const API = process.env.NEXT_PUBLIC_API_URL;

export default function OperatorAssignmentsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (silent = false) => {
    try {
      const { data } = await authClient.token();
      const res = await fetch(`${API}/requests/assigned`, {
        headers: { Authorization: `Bearer ${data?.token ?? ""}` },
        cache: "no-store",
      });
      const json = await res.json();
      setRequests(json.data ?? []);
      if (silent) setError("");
    } catch {
      if (!silent) setError("Could not load assigned requests. Is the backend running?");
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useLiveRefetch(() => load(true));

  if (loading) return <p className="p-6 text-sm text-white/60">Loading assigned requests...</p>;
  if (error) return <p className="p-6 text-sm text-red-300">{error}</p>;

  return (
    <div className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">My Assigned Requests</h1>
        <p className="mt-1 text-sm text-white/60">
          Collection requests assigned to you by Admin.
        </p>
      </div>

      {requests.length === 0 ? (
        <p className="text-sm text-white/60">No requests assigned to you yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {requests.map((req) => {
            const customer =
              req.customerId && typeof req.customerId === "object"
                ? req.customerId.name
                : "Customer";
            const categories = (req.items ?? [])
              .map((item) => item.categoryName)
              .filter(Boolean)
              .join(", ");
            const estimated = (req.items ?? []).reduce(
              (sum, item) => sum + (item.estimatedWeight ?? 0),
              0,
            );
            return (
              <div key={req._id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">{req.requestNumber}</h2>
                  <span className="rounded-full bg-[#c86a42]/15 px-2.5 py-1 text-xs text-[#e7b48f]">
                    {req.status}
                  </span>
                </div>
                <div className="mt-3 space-y-1 text-sm text-white/70">
                  <p>Customer: {customer}</p>
                  <p>Pickup address: {req.pickupAddress}</p>
                  <p>
                    Preferred pickup date:{" "}
                    {req.preferredDate
                      ? new Date(req.preferredDate).toLocaleDateString()
                      : "-"}
                  </p>
                  <p>Waste categories: {categories || "-"}</p>
                  <p>Estimated weight: {estimated} kg</p>
                </div>
                <Link
                  href={`/operator/requests/${req._id}`}
                  className="mt-4 inline-block rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10"
                >
                  View Details
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}