"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) return setError("Full name is required.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (!/^01[3-9]\d{8}$/.test(phone)) return setError("Enter a valid phone number (01XXXXXXXXX).");

    setLoading(true);
    const { error: signUpError } = await authClient.signUp.email({
      name: name.trim(),
      email,
      password,
      phone,
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message ?? "Registration failed. Please try again.");
      return;
    }

    router.push("/dashboard");
  }

  const inputClass =
    "w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42] focus:ring-2 focus:ring-[#c86a42]/30";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.05] p-8 text-white shadow-2xl backdrop-blur">
        <p className="text-[11px] font-semibold tracking-[0.34em] text-white/72 uppercase">Create account</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">Register</h1>
        <p className="mt-3 text-sm leading-7 text-white/72">
          Create your account to start scheduling smart waste pickups.
        </p>

        <form onSubmit={handleRegister} className="mt-8 space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-white/80" htmlFor="register-name">
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-white/80" htmlFor="register-email">
              Email
            </label>
            <input
              id="register-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-white/80" htmlFor="register-phone">
              Phone number
            </label>
            <input
              id="register-phone"
              type="tel"
              placeholder="01XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-white/80" htmlFor="register-password">
              Password
            </label>
            <input
              id="register-password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          {error ? (
            <p className="rounded-[14px] border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center rounded-[14px] bg-[#c86a42] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#b85d39] disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-sm text-white/60">
          Already have an account?{" "}
          <Link href="/login" className="text-[#e7b48f] transition hover:text-white">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}