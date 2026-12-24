"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { SafeImage } from "@/components/shared/safe-image";
import { useLiveRefetch } from "@/lib/use-live-refetch";

type Item = {
  categoryName?: string;
  estimatedWeight?: number;
  actualWeight?: number;
  unitPrice?: number;
  image?: string;
  description?: string;
};
type CollectionRequest = {
  _id: string;
  requestNumber: string;
  status: string;
  paymentStatus?: string;
  pickupAddress?: string;
  scheduledDate?: string;
  preferredDate?: string;
  estimatedFee?: number;
  finalFee?: number;
  collectionNotes?: string;
  assignedOperatorId?: { name?: string; email?: string; phone?: string } | string;
  items?: Item[];
};
type Recycling = {
  _id: string;
  categoryName?: string;
  actualCollected?: number;
  recyclable?: number;
  nonRecyclable?: number;
  processingStatus?: string;
};

const API = process.env.NEXT_PUBLIC_API_URL;
const FLOW = ["PENDING", "ASSIGNED", "SCHEDULED", "AWAITING_PAYMENT", "PAID", "COMPLETED"];

export default function RequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [recycling, setRecycling] = useState<Recycling[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (silent = false) => {
    try {
      const { data } = await authClient.token();
      const headers = { Authorization: `Bearer ${data?.token ?? ""}` };
      const reqJson = await fetch(`${API}/requests/${id}`, { headers, cache: "no-store" }).then((r) => r.json());
      const recJson = await fetch(`${API}/recycling-records/request/${id}`, { headers, cache: "no-store" })
        .then((r) => r.json())
        .catch(() => ({ data: [] }));
      setRequest(reqJson.data ?? null);
      setRecycling(Array.isArray(recJson.data) ? recJson.data : []);
      if (silent) setError("");
    } catch {
      if (!silent) setError("Could not load request details.");
    }
    if (!silent) setLoading(false);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  useLiveRefetch(() => load(true));

  async function handleCancel() {
    if (!window.confirm("Cancel this request?")) return;
    const { data } = await authClient.token();
    const res = await fetch(`${API}/requests/${id}/cancel`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${data?.token ?? ""}` },
    });
    if (res.ok) router.push("/dashboard/requests");
    else setError("Could not cancel this request.");
  }

  async function handlePay() {
    setPaying(true);
    setError("");
    try {
      const { data } = await authClient.token();
      const res = await fetch(`${API}/payments/create-session/${id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${data?.token ?? ""}` },
      });
      const json = await res.json();
      if (res.ok && json.data?.url) {
        window.location.href = json.data.url;
        return;
      }
      setError(json.message || "Could not start payment.");
    } catch {
      setError("Could not start payment.");
    }
    setPaying(false);
  }

  if (loading) return <p className="p-6 text-sm text-white/60">Loading details...</p>;
  if (!request) return <p className="p-6 text-sm text-red-300">{error || "Request not found."}</p>;

  const operator =
    typeof request.assignedOperatorId === "object" ? request.assignedOperatorId : null;
  const currentStep = FLOW.indexOf(request.status);
  const canCancel = ["PENDING", "ASSIGNED", "SCHEDULED"].includes(request.status);
  const canPay = request.status === "AWAITING_PAYMENT" && request.paymentStatus !== "PAID";

  return (
    <div className="space-y-8 p-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{request.requestNumber}</h1>
          <p className="mt-1 text-sm text-white/60">Collection request details</p>
        </div>
        <div className="flex gap-3">
          {canPay ? (
            <button onClick={handlePay} disabled={paying} className="rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium transition hover:bg-[#b85f3a] disabled:opacity-50">
              {paying ? "Opening payment..." : `Pay Now Tk ${request.finalFee ?? 0}`}
            </button>
          ) : null}
          {canCancel ? (
            <button onClick={handleCancel} className="rounded-[14px] border border-red-300/40 px-5 py-3 text-sm text-red-200 transition hover:bg-red-500/10">
              Cancel Request
            </button>
          ) : null}
        </div>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-semibold">Status Timeline</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {FLOW.map((step, index) => (
            <span key={step} className={`rounded-full px-3 py-1 text-xs ${index <= currentStep ? "bg-[#c86a42] text-white" : "border border-white/20 text-white/60"}`}>
              {step}
            </span>
          ))}
          {["REJECTED", "CANCELLED"].includes(request.status) ? (
            <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs text-red-200">{request.status}</span>
          ) : null}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-sm">
        <h2 className="font-semibold">Request Information</h2>
        <p>Pickup address: {request.pickupAddress || "-"}</p>
        <p>Scheduled pickup date: {request.scheduledDate ? new Date(request.scheduledDate).toLocaleDateString() : request.preferredDate ? new Date(request.preferredDate).toLocaleDateString() : "-"}</p>
        <p>Assigned Operator: {operator ? `${operator.name ?? ""} ${operator.phone ?? ""} ${operator.email ?? ""}` : "Not assigned yet"}</p>
        <p>Estimated collection fee: Tk {request.estimatedFee ?? 0}</p>
        <p>Final collection fee: {request.finalFee ? `Tk ${request.finalFee}` : "Not calculated yet"}</p>
        <p>Payment status: {request.paymentStatus ?? "UNPAID"}</p>
        <p>Collection status: {request.status}</p>
        <p>Collection notes: {request.collectionNotes || "-"}</p>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-semibold">Waste Categories</h2>
        {(request.items ?? []).map((item, index) => (
          <div key={index} className="flex flex-wrap items-center gap-4">
            {item.image ? (
              <SafeImage src={item.image} alt={item.categoryName ?? "Waste"} className="h-20 w-20 rounded-2xl object-cover" />
            ) : null}
            <div className="text-sm">
              <p>{item.categoryName}</p>
              <p className="text-white/60">
                Estimated: {item.estimatedWeight ?? 0} kg | Actual: {item.actualWeight ?? "-"} kg | Tk {item.unitPrice ?? 0}/kg
              </p>
              {item.description ? <p className="text-white/50">{item.description}</p> : null}
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="font-semibold">Recycling Summary</h2>
        {recycling.length === 0 ? (
          <p className="text-sm text-white/60">No recycling record yet.</p>
        ) : (
          recycling.map((r) => (
            <div key={r._id} className="flex flex-wrap justify-between gap-2 text-sm">
              <span>{r.categoryName}</span>
              <span className="text-white/60">
                Collected: {r.actualCollected ?? 0} kg | Recyclable: {r.recyclable ?? 0} kg | Non-recyclable: {r.nonRecyclable ?? 0} kg | {r.processingStatus}
              </span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}