"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    authClient
      .token()
      .then(({ data }) =>
        fetch(`${API}/users/me`, { headers: { Authorization: `Bearer ${data?.token ?? ""}` } }).then((r) => r.json()),
      )
      .then(async (json) => {
        if (cancelled) return;
        if (json.data) {
          setName(json.data.name ?? "");
          setEmail(json.data.email ?? "");
          setPhone(json.data.phone ?? "");
          setImage(json.data.image ?? "");
        } else {
          const session = await authClient.getSession();
          if (cancelled) return;
          setName(session.data?.user?.name ?? "");
          setEmail(session.data?.user?.email ?? "");
          setPhone((session.data?.user as { phone?: string } | undefined)?.phone ?? "");
        }
      })
      .catch(() => {
        if (!cancelled) setError("Could not load profile.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const { data } = await authClient.token();
    await fetch(`${API}/users/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data?.token ?? ""}`,
      },
      body: JSON.stringify({ name, email, phone, image: image || undefined }),
    });
    const res = await fetch(`${API}/users/me`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data?.token ?? ""}`,
      },
      body: JSON.stringify({ name, phone, image: image || undefined }),
    });
    const json = await res.json();
    if (!res.ok) return setError(json.message ?? "Failed to update profile.");
    setSuccess("Profile updated successfully.");
  }

  const inputClass =
    "w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42]";

  if (loading) return <p className="p-6 text-sm text-white/60">Loading profile...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-8 p-6 text-white">
      <div>
        <h1 className="text-2xl font-semibold">Customer Profile</h1>
        <p className="mt-1 text-sm text-white/60">View and update your profile information.</p>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-300">{success}</p> : null}

      <section className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="Profile" className="h-20 w-20 rounded-full object-cover" />
        ) : null}
        <input className={inputClass} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input className={`${inputClass} opacity-60`} placeholder="Email" value={email} disabled />
        <input className={inputClass} placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <label className="flex cursor-pointer items-center justify-center rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/70 transition hover:bg-white/10">
          {image ? "Profile image selected" : "Upload profile image (optional)"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const form = new FormData();
              form.append("image", file);
              const res = await fetch(
                `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
                { method: "POST", body: form },
              );
              const json = await res.json();
              if (json.data?.url) setImage(json.data.url);
            }}
          />
        </label>
        <button type="submit" className="w-full rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]">
          Update Profile
        </button>
      </section>
    </form>
  );
}