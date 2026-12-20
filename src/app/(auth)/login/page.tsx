import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.05] p-8 text-white shadow-2xl backdrop-blur">
        <p className="text-[11px] font-semibold tracking-[0.34em] text-white/72 uppercase">Welcome back</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">Login</h1>
        <p className="mt-3 text-sm leading-7 text-white/72">
          Sign in to manage your waste collection requests and account.
        </p>

        <div className="mt-8 space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-white/80" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              className="w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42] focus:ring-2 focus:ring-[#c86a42]/30"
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
              className="w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42] focus:ring-2 focus:ring-[#c86a42]/30"
            />
          </div>
          <button
            type="button"
            className="mt-2 inline-flex w-full items-center justify-center rounded-[14px] bg-[#c86a42] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#b85d39]"
          >
            Login
          </button>
        </div>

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
