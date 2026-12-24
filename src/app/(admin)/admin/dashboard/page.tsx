"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { authClient } from "@/lib/auth-client";
import { useLiveRefetch } from "@/lib/use-live-refetch";

type Stats = {
  totalCustomers: number;
  totalOperators: number;
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedRequests: number;
  totalWasteCollected: number;
  totalRecycledWaste: number;
  totalNonRecycledWaste: number;
  totalRevenue: number;
  statusDistribution: { _id: string; count: number }[];
  categoryDistribution: { _id: string; count: number; weight: number }[];
  monthlyRequests: { _id: string; count: number }[];
  monthlyRevenue: { _id: string; total: number }[];
  collectedByCategory: { _id: string; totalCollected: number; requests: number }[];
  areaStats: {
    areaName: string;
    totalRequests: number;
    completedRequests: number;
    totalRevenue: number;
  }[];
  recyclingCenterStats: {
    _id: string;
    totalRecords: number;
    totalCollected: number;
    totalRecyclable: number;
    totalNonRecyclable: number;
  }[];
  monthlyCollection: {
    _id: string;
    totalCollected: number;
    totalRecyclable: number;
    totalNonRecyclable: number;
  }[];
};

const API = process.env.NEXT_PUBLIC_API_URL;
const COLORS = ["#c86a42", "#e7b48f", "#7fb069", "#4d96ff", "#9b5de5", "#f15bb5"];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async (silent = false) => {
    try {
      const { data } = await authClient.token();
      const res = await fetch(`${API}/stats/admin`, {
        headers: { Authorization: `Bearer ${data?.token ?? ""}` },
        cache: "no-store",
      });
      const json = await res.json();
      if (json.data) {
        setStats(json.data);
        if (silent) setError("");
      }
    } catch {
      if (!silent) setError("Could not load dashboard stats.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useLiveRefetch(() => load(true));

  if (error) return <p className="p-6 text-sm text-red-300">{error}</p>;
  if (!stats) return <p className="p-6 text-sm text-white/60">Loading dashboard...</p>;

  const cards = [
    { label: "Total Customers", value: stats.totalCustomers },
    { label: "Total Operators", value: stats.totalOperators },
    { label: "Total Collection Requests", value: stats.totalRequests },
    { label: "Pending Requests", value: stats.pendingRequests },
    { label: "Scheduled Pickups", value: stats.scheduledPickups },
    { label: "Completed Requests", value: stats.completedRequests },
    { label: "Total Waste Collected", value: `${stats.totalWasteCollected} kg` },
    { label: "Total Recycled Waste", value: `${stats.totalRecycledWaste} kg` },
    { label: "Total Revenue", value: `Tk ${stats.totalRevenue}` },
  ];

  const recycledData = [
    { name: "Recycled", value: stats.totalRecycledWaste },
    { name: "Non-Recycled", value: stats.totalNonRecycledWaste },
  ];

  const chartCard = "rounded-2xl border border-white/10 bg-white/[0.04] p-5";

  return (
    <div className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-white/60">Platform overview and statistics.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className={chartCard}>
            <p className="text-sm text-white/60">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={chartCard}>
          <h2 className="mb-4 font-semibold">Monthly Collection Requests</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.monthlyRequests}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
              <XAxis dataKey="_id" stroke="#ffffff99" />
              <YAxis stroke="#ffffff99" allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#c86a42" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={chartCard}>
          <h2 className="mb-4 font-semibold">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
              <XAxis dataKey="_id" stroke="#ffffff99" />
              <YAxis stroke="#ffffff99" />
              <Tooltip />
              <Bar dataKey="total" fill="#7fb069" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={chartCard}>
          <h2 className="mb-4 font-semibold">Waste Category Distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={stats.categoryDistribution} dataKey="count" nameKey="_id" outerRadius={90} label>
                {stats.categoryDistribution.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className={chartCard}>
          <h2 className="mb-4 font-semibold">Recycled vs Non-Recycled Waste</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={recycledData} dataKey="value" nameKey="name" outerRadius={90} label>
                <Cell fill="#7fb069" />
                <Cell fill="#c86a42" />
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className={chartCard}>
          <h2 className="mb-4 font-semibold">Collection Request Status Distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.statusDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
              <XAxis dataKey="_id" stroke="#ffffff99" />
              <YAxis stroke="#ffffff99" allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#4d96ff" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={chartCard}>
          <h2 className="mb-4 font-semibold">Collected Waste by Category (kg)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.collectedByCategory ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
              <XAxis dataKey="_id" stroke="#ffffff99" />
              <YAxis stroke="#ffffff99" />
              <Tooltip />
              <Bar dataKey="totalCollected" fill="#9b5de5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={chartCard}>
          <h2 className="mb-4 font-semibold">Area-wise Collection Statistics</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.areaStats ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
              <XAxis dataKey="areaName" stroke="#ffffff99" />
              <YAxis stroke="#ffffff99" allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="totalRequests" name="Total Requests" fill="#4d96ff" radius={[6, 6, 0, 0]} />
              <Bar dataKey="completedRequests" name="Completed" fill="#7fb069" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={chartCard}>
          <h2 className="mb-4 font-semibold">Recycling Center Performance (kg)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.recyclingCenterStats ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
              <XAxis dataKey="_id" stroke="#ffffff99" />
              <YAxis stroke="#ffffff99" />
              <Tooltip />
              <Legend />
              <Bar dataKey="totalRecyclable" name="Recyclable" fill="#7fb069" radius={[6, 6, 0, 0]} />
              <Bar dataKey="totalNonRecyclable" name="Non-Recyclable" fill="#c86a42" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={chartCard}>
          <h2 className="mb-4 font-semibold">Monthly Waste Collection (kg)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.monthlyCollection ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff22" />
              <XAxis dataKey="_id" stroke="#ffffff99" />
              <YAxis stroke="#ffffff99" />
              <Tooltip />
              <Legend />
              <Bar dataKey="totalCollected" name="Collected" fill="#e7b48f" radius={[6, 6, 0, 0]} />
              <Bar dataKey="totalRecyclable" name="Recyclable" fill="#7fb069" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}