import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] px-6 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-white/[0.05] p-8 text-center text-white backdrop-blur">
        <p className="text-[11px] font-semibold tracking-[0.34em] text-white/72 uppercase">401</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">Unauthorized</h1>
        <p className="mt-3 text-sm leading-7 text-white/72">You must be signed in to access this resource.</p>
        <Link
          href="/login"
          className="mt-8 inline-flex items-center rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]"
        >
          Login
        </Link>
      </div>
    </main>
  );
}
