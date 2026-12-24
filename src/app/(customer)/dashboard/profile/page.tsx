"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { SafeImage } from "@/components/shared/safe-image";
import { uploadImageToImgBB } from "@/lib/image-upload";
import { useLiveRefetch } from "@/lib/use-live-refetch";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const dirtyRef = useRef(false);

  const load = useCallback(async (silent = false) => {
    try {
      const { data } = await authClient.token();
      const res = await fetch(`${API}/users/me`, {
        headers: { Authorization: `Bearer ${data?.token ?? ""}` },
        cache: "no-store",
      });
      const json = await res.json();
      if (!dirtyRef.current) {
        if (json.data) {
          setName(json.data.name ?? "");
          setEmail(json.data.email ?? "");
          setPhone(json.data.phone ?? "");
          setImage(json.data.image ?? "");
        } else {
          const session = await authClient.getSession();
          setName(session.data?.user?.name ?? "");
          setEmail(session.data?.user?.email ?? "");
          setPhone((session.data?.user as { phone?: string } | undefined)?.phone ?? "");
        }
      }
      if (silent) setError("");
    } catch {
      if (!silent) setError("Could not load profile.");
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useLiveRefetch(() => load(true));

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
    dirtyRef.current = false;
    setSuccess("Profile updated successfully.");
    void load(true);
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
          <SafeImage src={image} alt="Profile" className="h-20 w-20 rounded-full object-cover" />
        ) : null}
        <input className={inputClass} placeholder="Full name" value={name} onChange={(e) => { dirtyRef.current = true; setName(e.target.value); }} required />
        <input className={`${inputClass} opacity-60`} placeholder="Email" value={email} disabled />
        <input className={inputClass} placeholder="Phone number" value={phone} onChange={(e) => { dirtyRef.current = true; setPhone(e.target.value); }} />
        <label className="flex cursor-pointer items-center justify-center rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/70 transition hover:bg-white/10">
          {image ? "Profile image selected" : "Upload profile image (optional)"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              dirtyRef.current = true;
              const url = await uploadImageToImgBB(file).catch(() => null);
              if (url) setImage(url);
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