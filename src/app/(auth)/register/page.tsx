import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.05] p-8 text-white shadow-2xl backdrop-blur">
        <p className="text-[11px] font-semibold tracking-[0.34em] text-white/72 uppercase">Create account</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">Register</h1>
        <p className="mt-3 text-sm leading-7 text-white/72">
          Create your account to start scheduling smart waste pickups.
        </p>

        <div className="mt-8 space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-white/80" htmlFor="register-name">
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              placeholder="Your name"
              className="w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42] focus:ring-2 focus:ring-[#c86a42]/30"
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
              className="w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42] focus:ring-2 focus:ring-[#c86a42]/30"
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
              className="w-full rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[#c86a42] focus:ring-2 focus:ring-[#c86a42]/30"
            />
          </div>
          <button
            type="button"
            className="mt-2 inline-flex w-full items-center justify-center rounded-[14px] bg-[#c86a42] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#b85d39]"
          >
            Register
          </button>
        </div>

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
