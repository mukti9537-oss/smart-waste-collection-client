"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { PasswordInput } from "@/components/shared/password-input";

type Operator = {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    role: string;
    isActive: boolean;
};
type CollectionRequest = {
    _id: string;
    requestNumber: string;
    status: string;
    assignedOperatorId?: { _id: string } | string;
};

const API = process.env.NEXT_PUBLIC_API_URL;

async function authHeaders() {
    const { data } = await authClient.token();
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data?.token ?? ""}`,
    };
}

export default function AdminOperatorsPage() {
    const [operators, setOperators] = useState<Operator[]>([]);
    const [requests, setRequests] = useState<CollectionRequest[]>([]);
    const [details, setDetails] = useState<Operator | null>(null);
    const [editing, setEditing] = useState<Operator | null>(null);
    const [editForm, setEditForm] = useState({ name: "", phone: "" });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });

    const load = useCallback(async () => {
        try {
            const headers = await authHeaders();
            const [opRes, reqRes] = await Promise.all([
                fetch(`${API}/users?role=OPERATOR`, { headers }),
                fetch(`${API}/requests`, { headers }),
            ]);
            const opJson = await opRes.json();
            const reqJson = await reqRes.json();
            setOperators(opJson.data ?? []);
            setRequests(reqJson.data ?? []);
        } catch {
            setError("Could not load operators. Is the backend running?");
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        let cancelled = false;
        authHeaders()
            .then((headers) =>
                Promise.all([
                    fetch(`${API}/users?role=OPERATOR`, { headers }).then((r) => r.json()),
                    fetch(`${API}/requests`, { headers }).then((r) => r.json()),
                ]),
            )
            .then(([opJson, reqJson]) => {
                if (cancelled) return;
                setOperators(opJson.data ?? []);
                setRequests(reqJson.data ?? []);
            })
            .catch(() => {
                if (!cancelled) setError("Could not load operators. Is the backend running?");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSaving(true);
        const res = await fetch("/api/admin/create-operator", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
        });
        const json = await res.json();
        setSaving(false);
        if (!res.ok) return setError(json.message ?? "Failed to create operator.");
        setSuccess("Operator account created successfully.");
        setForm({ name: "", email: "", phone: "", password: "" });
        load();
    }

    async function toggleActive(op: Operator) {
        await fetch(`${API}/users/${op._id}/status`, {
            method: "PATCH",
            headers: await authHeaders(),
            body: JSON.stringify({ isActive: !op.isActive }),
        });
        load();
    }

    function startEdit(op: Operator) {
        setEditing(op);
        setEditForm({ name: op.name, phone: op.phone ?? "" });
    }

    async function handleEdit(e: React.FormEvent) {
        e.preventDefault();
        if (!editing) return;
        const res = await fetch(`${API}/users/${editing._id}`, {
            method: "PATCH",
            headers: await authHeaders(),
            body: JSON.stringify(editForm),
        });
        const json = await res.json();
        if (!res.ok) return setError(json.message ?? "Failed to update operator.");
        setSuccess("Operator updated successfully.");
        setEditing(null);
        load();
    }

    async function handleDelete(op: Operator) {
        if (!window.confirm(`Delete operator ${op.name}? If collection records exist, the account will be deactivated instead.`)) return;
        const res = await fetch(`${API}/users/${op._id}`, {
            method: "DELETE",
            headers: await authHeaders(),
        });
        const json = await res.json();
        if (!res.ok) return setError(json.message ?? "Failed to delete operator.");
        setSuccess(json.message ?? "Operator deleted successfully.");
        load();
    }

    function operatorRequests(op: Operator) {
        return requests.filter((req) => {
            const assigned =
                req.assignedOperatorId && typeof req.assignedOperatorId === "object"
                    ? req.assignedOperatorId._id
                    : req.assignedOperatorId;
            return assigned === op._id;
        });
    }

    const inputClass =
        "w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42]";

    return (
        <div className="space-y-8 p-6 text-white">
            <div>
                <h1 className="text-2xl font-semibold">Manage Operators</h1>
                <p className="mt-1 text-sm text-white/60">Create and manage operator accounts. Only Admin can create operators.</p>
            </div>

            <form onSubmit={handleCreate} className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:grid-cols-2">
                <input className={inputClass} placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <input className={inputClass} placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                <input className={inputClass} placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
                <PasswordInput
                    className={inputClass}
                    placeholder="Temporary password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                />
                {error ? <p className="text-sm text-red-300 md:col-span-2">{error}</p> : null}
                {success ? <p className="text-sm text-emerald-300 md:col-span-2">{success}</p> : null}
                <button type="submit" disabled={saving} className="rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39] disabled:opacity-60 md:col-span-2">
                    {saving ? "Creating..." : "Create Operator"}
                </button>
            </form>

            {loading ? (
                <p className="text-sm text-white/60">Loading operators...</p>
            ) : operators.length === 0 ? (
                <p className="text-sm text-white/60">No operators yet. Create the first one above.</p>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {operators.map((op) => {
                        const assigned = operatorRequests(op);
                        const completed = assigned.filter((r) => r.status === "COMPLETED").length;
                        return (
                            <div key={op._id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                                <div className="flex items-center justify-between">
                                    <h2 className="font-semibold">{op.name}</h2>
                                    <span className={`rounded-full px-2.5 py-1 text-xs ${op.isActive ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/50"}`}>
                                        {op.isActive ? "Active" : "Inactive"}
                                    </span>
                                </div>
                                <p className="mt-2 text-sm text-white/60">{op.email}</p>
                                <p className="text-sm text-white/60">{op.phone}</p>
                                <p className="mt-3 text-sm text-[#e7b48f]">
                                    Assigned: {assigned.length} | Completed: {completed}
                                </p>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    <button onClick={() => setDetails(op)} className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10">
                                        View Details
                                    </button>
                                    <button onClick={() => startEdit(op)} className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10">
                                        Edit
                                    </button>
                                    <button onClick={() => toggleActive(op)} className="rounded-full border border-white/20 px-4 py-2 text-xs text-white transition hover:bg-white/10">
                                        {op.isActive ? "Deactivate" : "Activate"}
                                    </button>
                                    <button onClick={() => handleDelete(op)} className="rounded-full border border-red-300/30 px-4 py-2 text-xs text-red-300 transition hover:bg-red-500/10">
                                        Delete
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {editing ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6" onClick={() => setEditing(null)}>
                    <form onSubmit={handleEdit} className="w-full max-w-md space-y-4 rounded-2xl border border-white/10 bg-[#1a1a22] p-6" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-xl font-semibold">Update Operator</h2>
                        <input className={inputClass} placeholder="Full name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
                        <input className={inputClass} placeholder="Phone number" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} required />
                        <div className="flex gap-2">
                            <button type="button" onClick={() => setEditing(null)} className="flex-1 rounded-[14px] border border-white/20 px-6 py-3 text-sm text-white transition hover:bg-white/10">
                                Cancel
                            </button>
                            <button type="submit" className="flex-1 rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            ) : null}

            {details ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6" onClick={() => setDetails(null)}>
                    <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#1a1a22] p-6" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-xl font-semibold">{details.name}</h2>
                        <div className="mt-3 space-y-2 text-sm text-white/70">
                            <p>Email: {details.email}</p>
                            <p>Phone: {details.phone}</p>
                            <p>Status: {details.isActive ? "Active" : "Inactive"}</p>
                            <p className="pt-2 font-medium text-white">Assigned collection requests:</p>
                            {operatorRequests(details).length === 0 ? (
                                <p>No assigned requests yet.</p>
                            ) : (
                                operatorRequests(details).map((req) => (
                                    <p key={req._id}>{req.requestNumber} - {req.status}</p>
                                ))
                            )}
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