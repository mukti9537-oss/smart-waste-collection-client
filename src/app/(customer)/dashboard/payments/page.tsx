"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useLiveRefetch } from "@/lib/use-live-refetch";

type Payment = {
  _id: string;
  requestId?: { requestNumber?: string } | string;
  transactionId?: string;
  amount?: number;
  paymentMethod?: string;
  method?: string;
  status?: string;
  createdAt?: string;
};

const API = process.env.NEXT_PUBLIC_API_URL;

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [selected, setSelected] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (silent = false) => {
    try {
      const { data } = await authClient.token();
      const res = await fetch(`${API}/payments/my`, {
        headers: { Authorization: `Bearer ${data?.token ?? ""}` },
        cache: "no-store",
      });
      const json = await res.json();
      const list: Payment[] = Array.isArray(json.data) ? json.data : [];
      setPayments(list);
      setSelected((prev) => (prev ? list.find((p) => p._id === prev._id) ?? prev : null));
      if (silent) setError("");
    } catch {
      if (!silent) setError("Could not load payments. Is the backend running?");
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useLiveRefetch(() => load(true));

  function requestNumber(p: Payment) {
    return typeof p.requestId === "object" ? p.requestId?.requestNumber ?? "-" : "-";
  }

  if (loading) return <p className="p-6 text-sm text-white/60">Loading payments...</p>;

  return (
    <div className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">Payment History</h1>
        <p className="mt-1 text-sm text-white/60">Your own payment records.</p>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      {payments.length === 0 ? (
        <p className="text-sm text-white/60">No payments yet.</p>
      ) : (
        <div className="space-y-4">
          {payments.map((p) => (
            <div key={p._id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 text-sm">
                  <p className="font-medium">{requestNumber(p)}</p>
                  <p className="mt-1 max-w-xs truncate text-xs text-white/50">Transaction ID: {p.transactionId ?? "-"}</p>
                  <p className="mt-1 text-xs text-white/50">
                    {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ""} | {p.paymentMethod ?? p.method ?? "-"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">Tk {p.amount ?? 0}</span>
                  <span className="rounded-full border border-white/20 px-3 py-1 text-xs">{p.status ?? "-"}</span>
                  <button onClick={() => setSelected(p)} className="rounded-full border border-white/20 px-4 py-2 text-xs transition hover:bg-white/10">
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md space-y-3 rounded-2xl border border-white/10 bg-[#1a1a22] p-6 text-sm">
            <h2 className="font-semibold">Payment Details</h2>
            <p>Request number: {requestNumber(selected)}</p>
            <p className="break-all">Transaction ID: {selected.transactionId ?? "-"}</p>
            <p>Amount: Tk {selected.amount ?? 0}</p>
            <p>Payment method: {selected.paymentMethod ?? selected.method ?? "-"}</p>
            <p>Payment date: {selected.createdAt ? new Date(selected.createdAt).toLocaleString() : "-"}</p>
            <p>Status: {selected.status ?? "-"}</p>
            <button onClick={() => setSelected(null)} className="w-full rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}