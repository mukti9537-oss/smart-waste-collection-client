"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";

type Person = { _id: string; name: string; email: string; phone?: string; role?: string };
type Item = {
  categoryId: string;
  categoryName: string;
  estimatedWeight: number;
  actualWeight?: number;
  unitPrice: number;
};
type CollectionRequest = {
  _id: string;
  requestNumber: string;
  customerId?: Person | string;
  assignedOperatorId?: Person | string;
  areaId?: { name: string; city: string } | string;
  items: Item[];
  pickupAddress: string;
  preferredDate: string;
  scheduledDate?: string;
  timeSlot?: string;
  instructions?: string;
  estimatedFee: number;
  finalFee?: number;
  status: string;
  paymentStatus: string;
  rejectionReason?: string;
  createdAt: string;
};

const API = process.env.NEXT_PUBLIC_API_URL;
const STATUSES = ["PENDING", "ASSIGNED", "SCHEDULED", "IN_PROGRESS", "COLLECTED", "COMPLETED", "REJECTED", "CANCELLED"];
const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED"];
const PAGE_SIZE = 5;

async function authHeaders() {
  const { data } = await authClient.token();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${data?.token ?? ""}`,
  };
}

function personName(person?: Person | string) {
  return person && typeof person === "object" ? person.name : "Unknown";
}

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [operators, setOperators] = useState<Person[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [details, setDetails] = useState<CollectionRequest | null>(null);
  const [operatorChoice, setOperatorChoice] = useState<Record<string, string>>({});
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const headers = await authHeaders();
      const [reqRes, userRes] = await Promise.all([
        fetch(`${API}/requests`, { headers }),
        fetch(`${API}/users`, { headers }),
      ]);
      const reqJson = await reqRes.json();
      const userJson = await userRes.json();
      setRequests(reqJson.data ?? []);
      const users: Person[] = userJson.data ?? [];
      setOperators(users.filter((u) => u.role === "OPERATOR"));
    } catch {
      setError("Could not load requests. Is the backend running?");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    authHeaders()
      .then((headers) =>
        Promise.all([
          fetch(`${API}/requests`, { headers }).then((r) => r.json()),
          fetch(`${API}/users`, { headers }).then((r) => r.json()),
        ]),
      )
      .then(([reqJson, userJson]) => {
        if (cancelled) return;
        setRequests(reqJson.data ?? []);
        const users: Person[] = userJson.data ?? [];
        setOperators(users.filter((u) => u.role === "OPERATOR"));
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

  const filtered = useMemo(() => {
    const result = requests.filter((req) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        req.requestNumber.toLowerCase().includes(q) ||
        personName(req.customerId).toLowerCase().includes(q);
      const matchesStatus = !statusFilter || req.status === statusFilter;
      const matchesPayment = !paymentFilter || req.paymentStatus === paymentFilter;
      return matchesSearch && matchesStatus && matchesPayment;
    });

    return [...result].sort((a, b) => {
      if (sortBy === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === "fee-high") return b.estimatedFee - a.estimatedFee;
      if (sortBy === "fee-low") return a.estimatedFee - b.estimatedFee;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [requests, search, statusFilter, paymentFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  async function approveAndAssign(req: CollectionRequest) {
    const operatorId = operatorChoice[req._id];
    if (!operatorId) return setError("Select an operator first.");
    setError("");
    const res = await fetch(`${API}/requests/${req._id}/assign`, {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ assignedOperatorId: operatorId }),
    });
    const json = await res.json();
    if (!res.ok) return setError(json.message ?? "Failed to assign operator.");
    load();
  }

  async function reject(req: CollectionRequest) {
    const reason = rejectReason[req._id]?.trim();
    if (!reason) return setError("Enter a rejection reason first.");
    setError("");
    const res = await fetch(`${API}/requests/${req._id}/status`, {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ status: "REJECTED", rejectionReason: reason }),
    });
    const json = await res.json();
    if (!res.ok) return setError(json.message ?? "Failed to reject request.");
    load();
  }

  const inputClass =
    "rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42]";

  return (
    <div className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">Collection Requests</h1>
        <p className="mt-1 text-sm text-white/60">Review, approve, assign operators and reject requests.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          className={`${inputClass} min-w-64 flex-1`}
          placeholder="Search by request number or customer name"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className={inputClass}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="" className="text-black">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="text-black">{s}</option>
          ))}
        </select>
        <select
          className={inputClass}
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="" className="text-black">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s} className="text-black">{s}</option>
          ))}
        </select>
        <select
          className={inputClass}
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setPage(1);
          }}
        >
          <option value="newest" className="text-black">Newest First</option>
          <option value="oldest" className="text-black">Oldest First</option>
          <option value="fee-high" className="text-black">Fee: High to Low</option>
          <option value="fee-low" className="text-black">Fee: Low to High</option>
        </select>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      {loading ? (
        <p className="text-sm text-white/60">Loading requests...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-white/60">No collection requests found.</p>
      ) : (
        <>
          <div className="space-y-4">
            {paginated.map((req) => (
              <div key={req._id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{req.requestNumber}</h2>
                    <p className="mt-1 text-sm text-white/60">
                      Customer: {personName(req.customerId)} | Operator: {personName(req.assignedOperatorId)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="rounded-full bg-[#c86a42]/15 px-3 py-1 text-xs text-[#f0c9b3]">{req.status}</span>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">{req.paymentStatus}</span>
                  </div>
                </div>
                <p className="mt-3 text-sm text-white/60">
                  {req.items.map((i) => `${i.categoryName} (${i.estimatedWeight} kg)`).join(", ")}
                </p>
                <p className="mt-1 text-sm text-[#e7b48f]">Estimated fee: Tk {req.estimatedFee}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button onClick={() => setDetails(req)} className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10">
                    View Details
                  </button>
                  {!["COMPLETED", "CANCELLED", "REJECTED"].includes(req.status) ? (
                    <>
                      <select
                        className="rounded-full border border-white/20 bg-transparent px-3 py-2 text-xs text-white"
                        value={operatorChoice[req._id] ?? ""}
                        onChange={(e) => setOperatorChoice({ ...operatorChoice, [req._id]: e.target.value })}
                      >
                        <option value="" className="text-black">Select Operator</option>
                        {operators.map((op) => (
                          <option key={op._id} value={op._id} className="text-black">{op.name}</option>
                        ))}
                      </select>
                      <button onClick={() => approveAndAssign(req)} className="rounded-full bg-[#c86a42] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#b85d39]">
                        {req.assignedOperatorId ? "Reassign Operator" : "Approve and Assign"}
                      </button>
                    </>
                  ) : null}
                </div>

                {["PENDING", "ASSIGNED", "SCHEDULED"].includes(req.status) ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <input
                      className="min-w-64 flex-1 rounded-full border border-white/20 bg-transparent px-4 py-2 text-xs text-white placeholder:text-white/35"
                      placeholder="Rejection reason"
                      value={rejectReason[req._id] ?? ""}
                      onChange={(e) => setRejectReason({ ...rejectReason, [req._id]: e.target.value })}
                    />
                    <button onClick={() => reject(req)} className="rounded-full border border-red-400/30 px-4 py-2 text-xs text-red-300 transition hover:bg-red-500/10">
                      Reject Request
                    </button>
                  </div>
                ) : null}
                {req.status === "REJECTED" && req.rejectionReason ? (
                  <p className="mt-3 text-sm text-red-300">Rejection reason: {req.rejectionReason}</p>
                ) : null}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-white/60">
              Showing {paginated.length} of {filtered.length} requests
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
                className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-1 text-xs text-white/60">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {details ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6" onClick={() => setDetails(null)}>
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#1a1a22] p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-semibold">{details.requestNumber}</h2>
            <div className="mt-4 space-y-2 text-sm text-white/70">
              <p>Customer: {personName(details.customerId)}</p>
              <p>Operator: {personName(details.assignedOperatorId)}</p>
              <p>Pickup address: {details.pickupAddress}</p>
              <p>Preferred date: {new Date(details.preferredDate).toLocaleDateString()}</p>
              {details.timeSlot ? <p>Time slot: {details.timeSlot}</p> : null}
              {details.instructions ? <p>Instructions: {details.instructions}</p> : null}
              <p>Status: {details.status}</p>
              <p>Payment status: {details.paymentStatus}</p>
              <p>Estimated fee: Tk {details.estimatedFee}</p>
              {details.finalFee !== undefined ? <p>Final fee: Tk {details.finalFee}</p> : null}
              <div>
                <p className="font-medium text-white">Items:</p>
                {details.items.map((item, i) => (
                  <p key={i}>
                    {item.categoryName} - estimated {item.estimatedWeight} kg
                    {item.actualWeight !== undefined ? `, actual ${item.actualWeight} kg` : ""} at Tk {item.unitPrice}/kg
                  </p>
                ))}
              </div>
            </div>
            <button onClick={() => setDetails(null)} className="mt-5 w-full rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}