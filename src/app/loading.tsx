export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-white/10" />
      <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-white/10" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="h-3 w-24 animate-pulse rounded bg-white/10" />
            <div className="mt-4 h-8 w-16 animate-pulse rounded bg-white/10" />
          </div>
        ))}
      </div>
      <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
        {[1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="h-4 w-full animate-pulse rounded bg-white/10" />
        ))}
      </div>
    </div>
  );
}