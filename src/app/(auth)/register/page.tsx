"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api-client";

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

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

    if (signUpError) {
      setLoading(false);
      setError(signUpError.message ?? "Registration failed. Please try again.");
      return;
    }

    // Save the profile on the backend server right after registration.
    // Retry a few times because the session token can take a moment.
    let synced = false;
    for (let attempt = 0; attempt < 3 && !synced; attempt++) {
      try {
        await apiFetch("/users/sync", {
          method: "POST",
          body: JSON.stringify({ name: name.trim(), email, phone }),
        });
        synced = true;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    setLoading(false);

    if (!synced) {
      setError("Account created, but profile could not be saved. Please login and try again.");
      return;
    }

    router.push("/dashboard");
  }

  async function handleGoogle() {
    setError("");
    setGoogleLoading(true);
    const { error: googleError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
    if (googleError) {
      setGoogleLoading(false);
      setError(googleError.message ?? "Google sign-in failed. Please try again.");
    }
  }

  const inputClass =
    "w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42] focus:ring-2 focus:ring-[#c86a42]/30";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] px-6 pb-16 pt-32">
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
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 transition hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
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

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading}
          className="mt-3 inline-flex w-full items-center justify-center gap-3 rounded-[14px] border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-white/10 disabled:opacity-60"
        >
          <GoogleLogo />
          {googleLoading ? "Connecting to Google..." : "Continue with Google"}
        </button>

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
