"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SafeImage } from "@/components/shared/safe-image";
import { useLiveRefetch } from "@/lib/use-live-refetch";

const services = [
  {
    title: "Waste Pickup Requests",
    description: "Schedule convenient pickups with clear request details and preferred collection times.",
  },
  {
    title: "Category-Based Collection",
    description: "Sort waste by category so recyclable materials are handled responsibly.",
  },
  {
    title: "Collection Tracking",
    description: "Follow request progress from scheduling to collection with transparent status updates.",
  },
];

type Category = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  pricePerKg?: number;
  examples?: string[] | string;
};

const API = process.env.NEXT_PUBLIC_API_URL;

export default function ServicesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (silent = false) => {
    try {
      const res = await fetch(`${API}/categories/active`, { cache: "no-store" });
      const json = await res.json();
      setCategories(Array.isArray(json.data) ? json.data : []);
    } catch {
      if (!silent) setCategories([]);
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void load();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [load]);

  useLiveRefetch(() => load(true));

  return (
    <main className="min-h-[70vh] bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] px-6 pb-20 pt-32 text-white">
      <div className="mx-auto max-w-5xl">
        <p className="text-[12px] font-semibold tracking-[0.34em] text-white/72 uppercase">Services</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Collection services that fit your routine</h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-white/72">
          Explore the waste collection and recycling services available through EcoCollect.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {services.map((service) => (
            <div key={service.title} className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur">
              <div className="mb-4 h-1.5 w-10 rounded-full bg-[#c86a42]" />
              <h2 className="text-lg font-semibold tracking-tight text-white">{service.title}</h2>
              <p className="mt-3 text-sm leading-7 text-white/72">{service.description}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-16 text-2xl font-semibold tracking-tight text-white">Available Collection Services</h2>
        <p className="mt-2 text-sm text-white/72">
          These collection services come from the waste categories managed by the Admin.
        </p>

        {loading ? (
          <p className="mt-8 text-sm text-white/60">Loading services...</p>
        ) : categories.length === 0 ? (
          <p className="mt-8 text-sm text-white/60">No collection services available right now.</p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <div
                key={category._id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur"
              >
                {category.image ? (
                  <SafeImage
                    src={category.image}
                    alt={category.name}
                    className="h-44 w-full object-cover"
                  />
                ) : null}
                <div className="p-6">
                  <h3 className="text-lg font-semibold tracking-tight text-white">{category.name}</h3>
                  {category.description ? (
                    <p className="mt-2 text-sm leading-7 text-white/72">{category.description}</p>
                  ) : null}
                  {category.examples ? (
                    <p className="mt-2 text-sm text-white/60">
                      Examples: {Array.isArray(category.examples) ? category.examples.join(", ") : category.examples}
                    </p>
                  ) : null}
                  {category.pricePerKg !== undefined ? (
                    <p className="mt-3 text-sm font-medium text-[#e7b48f]">Tk {category.pricePerKg} / kg</p>
                  ) : null}
                  <Link
                    href="/dashboard/request-pickup"
                    className="mt-5 inline-flex rounded-full bg-[#c86a42] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#b85d39]"
                  >
                    Request Pickup
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}