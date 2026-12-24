"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SafeImage } from "@/components/shared/safe-image";
import { useLiveRefetch } from "@/lib/use-live-refetch";

type Category = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  examples?: string[];
  pricePerKg: number;
  isActive: boolean;
};

const API = process.env.NEXT_PUBLIC_API_URL;

export default function WasteCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [details, setDetails] = useState<Category | null>(null);

  const load = useCallback(async (silent = false) => {
    try {
      const res = await fetch(`${API}/categories/active`, { cache: "no-store" });
      const json = await res.json();
      const list: Category[] = Array.isArray(json.data) ? json.data : [];
      setCategories(list);
      setDetails((prev) => (prev ? list.find((c) => c._id === prev._id) ?? prev : null));
      if (silent) setError("");
    } catch {
      if (!silent) setError("Could not load categories. Please try again later.");
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useLiveRefetch(() => load(true));

  return (
    <main className="min-h-screen bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] px-6 pt-36 pb-20 text-white">
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-semibold tracking-[0.34em] text-white/72 uppercase">
          Waste Categories
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          Know what can be recycled
        </h1>
        <p className="mt-4 max-w-2xl text-white/72">
          Browse recyclable waste categories and learn how to sort materials responsibly.
        </p>

        {loading ? (
          <p className="mt-12 text-white/60">Loading categories...</p>
        ) : error ? (
          <p className="mt-12 text-red-300">{error}</p>
        ) : categories.length === 0 ? (
          <p className="mt-12 text-white/60">No categories available yet.</p>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur"
              >
                {cat.image ? (
                  <SafeImage width={192} height={192} src={cat.image} alt={cat.name} className="h-48 w-full object-cover" />
                ) : null}
                <div className="p-6">
                  <h2 className="text-xl font-semibold">{cat.name}</h2>
                  <p className="mt-2 text-sm leading-6 text-white/70">{cat.description}</p>
                  {(cat.examples ?? []).length > 0 ? (
                    <p className="mt-3 text-sm text-white/55">
                      Examples: {(cat.examples ?? []).join(", ")}
                    </p>
                  ) : null}
                  <p className="mt-3 text-sm font-medium text-[#e7b48f]">
                    Tk {cat.pricePerKg} / kg
                  </p>
                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => setDetails(cat)}
                      className="rounded-full border border-white/25 px-5 py-2.5 text-sm text-white transition hover:bg-white/10"
                    >
                      View Details
                    </button>
                    <Link
                      href="/dashboard/request-pickup"
                      className="rounded-full bg-[#c86a42] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#b85d39]"
                    >
                      Request Pickup
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {details ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6"
          onClick={() => setDetails(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1a1a22] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {details.image ? (
              <SafeImage width={192} height={192} src={details.image} alt={details.name} className="mb-4 h-48 w-full rounded-xl object-cover" />
            ) : null}
            <h2 className="text-xl font-semibold">{details.name}</h2>
            <p className="mt-2 text-sm leading-6 text-white/70">{details.description}</p>
            <p className="mt-3 text-sm text-[#e7b48f]">Tk {details.pricePerKg} / kg</p>
            <p className="mt-2 text-sm text-white/60">
              Examples: {(details.examples ?? []).join(", ") || "None"}
            </p>
            <div className="mt-5 flex gap-3">
              <Link
                href="/dashboard/request-pickup"
                className="flex-1 rounded-[14px] bg-[#c86a42] px-6 py-3 text-center text-sm font-medium text-white transition hover:bg-[#b85d39]"
              >
                Request Pickup
              </Link>
              <button
                onClick={() => setDetails(null)}
                className="rounded-[14px] border border-white/20 px-6 py-3 text-sm text-white transition hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}