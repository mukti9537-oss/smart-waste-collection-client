"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useLiveRefetch } from "@/lib/use-live-refetch";

type Notification = {
  _id: string;
  title?: string;
  message?: string;
  type?: string;
  isRead?: boolean;
  createdAt?: string;
};

const API = process.env.NEXT_PUBLIC_API_URL;

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (silent = false) => {
    try {
      const { data } = await authClient.token();
      const res = await fetch(`${API}/notifications/my`, {
        headers: { Authorization: `Bearer ${data?.token ?? ""}` },
        cache: "no-store",
      });
      const json = await res.json();
      setNotifications(Array.isArray(json.data) ? json.data : []);
      if (silent) setError("");
    } catch {
      if (!silent) setError("Could not load notifications.");
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useLiveRefetch(() => load(true));

  async function markRead(id: string) {
    const { data } = await authClient.token();
    await fetch(`${API}/notifications/${id}/read`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${data?.token ?? ""}` },
    });
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
  }

  if (loading) return <p className="p-6 text-sm text-white/60">Loading notifications...</p>;

  return (
    <div className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <p className="mt-1 text-sm text-white/60">Updates about your collection requests.</p>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      {notifications.length === 0 ? (
        <p className="text-sm text-white/60">No notifications yet.</p>
      ) : (
        <div className="space-y-4">
          {notifications.map((n) => (
            <button
              key={n._id}
              onClick={() => markRead(n._id)}
              className={`block w-full rounded-2xl border p-5 text-left transition hover:bg-white/[0.06] ${n.isRead ? "border-white/10 bg-white/[0.04]" : "border-[#c86a42]/50 bg-[#c86a42]/10"}`}
            >
              <p className="text-sm font-medium">{n.title ?? "Notification"}</p>
              <p className="mt-1 text-sm text-white/70">{n.message}</p>
              <p className="mt-2 text-xs text-white/45">
                {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""} {n.isRead ? "" : "| New"}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}