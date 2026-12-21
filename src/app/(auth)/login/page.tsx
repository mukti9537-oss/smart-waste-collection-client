"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { authClient } from "@/lib/auth-client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function dashboardForRole(role?: string) {
    if (role === "ADMIN") return "/admin/dashboard";
    if (role === "OPERATOR") return "/operator/dashboard";
    return "/dashboard";
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address.");
    if (!password) return setError("Password is required.");

    setLoading(true);
    const { data, error: signInError } = await authClient.signIn.email({ email, password });
    setLoading(false);

    if (signInError) {
      setError(signInError.message ?? "Login failed. Check your email and password.");
      return;
    }

    const role = (data?.user as { role?: string } | undefined)?.role;
    const callbackUrl = searchParams.get("callbackUrl");
    const target =
      callbackUrl === "/admin"
        ? dashboardForRole(role)
        : callbackUrl && callbackUrl.startsWith("/")
          ? callbackUrl
          : dashboardForRole(role);

    router.push(target);
    router.refresh();
  }

  async function handleGoogle() {
    setError("");
    await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
  }

  const inputClass =
    "w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42] focus:ring-2 focus:ring-[#c86a42]/30";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.05] p-8 text-white shadow-2xl backdrop-blur">
        <p className="text-[11px] font-semibold tracking-[0.34em] text-white/72 uppercase">Welcome back</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">Login</h1>
        <p className="mt-3 text-sm leading-7 text-white/72">
          Sign in to manage your waste collection requests and account.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-white/80" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-white/80" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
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
            {loading ? "Signing in..." : "Login"}
          </button>

          <button
            type="button"
            onClick={handleGoogle}
            className="inline-flex w-full items-center justify-center rounded-[14px] border border-white/20 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Continue with Google
          </button>
        </form>

        <p className="mt-6 text-sm text-white/60">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-[#e7b48f] transition hover:text-white">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}