"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { authClient } from "@/lib/auth-client";

type Item = {
  categoryName?: string;
  actualWeight?: number;
  estimatedWeight?: number;
};
type CollectionRequest = {
  _id: string;
  status: string;
  items?: Item[];
};

const API = process.env.NEXT_PUBLIC_API_URL;
const COLORS = ["#c86a42", "#e7b48f", "#7fb069", "#5b8e7d", "#bc4b51", "#8e9aaf"];

export default function OperatorDashboardPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    authClient
      .token()
      .then(({ data }) =>
        fetch(`${API}/requests/assigned`, {
          headers: { Authorization: `Bearer ${data?.token ?? ""}` },
        }).then((r) => r.json()),
      )
      .then((json) => {
        if (cancelled) return;
        setRequests(json.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load dashboard. Is the backend running?");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const count = (statuses: string[]) =>
    requests.filter((r) => statuses.includes(r.status)).length;

  const cards = [
    { label: "Total Assigned Requests", value: requests.length },
    { label: "New Assigned Requests", value: count(["ASSIGNED"]) },
    { label: "Scheduled Pickups", value: count(["SCHEDULED", "IN_PROGRESS"]) },
    { label: "Collected Requests", value: count(["COLLECTED"]) },
    { label: "Completed Requests", value: count(["COMPLETED"]) },
  ];

  const statusData = ["ASSIGNED", "SCHEDULED", "IN_PROGRESS", "COLLECTED", "COMPLETED"].map(
    (status) => ({ name: status, value: count([status]) }),
  );

  const categoryMap = new Map<string, number>();
  let totalWeight = 0;
  requests.forEach((req) => {
    (req.items ?? []).forEach((item) => {
      const weight = item.actualWeight ?? 0;
      totalWeight += weight;
      const name = item.categoryName ?? "Other";
      categoryMap.set(name, (categoryMap.get(name) ?? 0) + weight);
    });
  });
  const categoryData = Array.from(categoryMap, ([name, value]) => ({ name, value }));

  if (loading) return <p className="p-6 text-sm text-white/60">Loading dashboard...</p>;
  if (error) return <p className="p-6 text-sm text-red-300">{error}</p>;

  return (
    <div className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">Operator Dashboard</h1>
        <p className="mt-1 text-sm text-white/60">
          Your assigned collection requests and collection statistics.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-white/60">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
        <p className="text-sm text-white/60">Total Collected Waste Weight</p>
        <p className="mt-2 text-3xl font-semibold">{totalWeight} kg</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <h2 className="mb-4 font-semibold">Collection Statistics</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#c86a42" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <h2 className="mb-4 font-semibold">Waste Category Distribution (kg)</h2>
          {categoryData.length === 0 ? (
            <p className="text-sm text-white/60">No collected waste yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" outerRadius={90} label>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}