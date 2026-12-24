"use client";

import { useCallback, useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { SafeImage } from "@/components/shared/safe-image";
import { useLiveRefetch } from "@/lib/use-live-refetch";

type Category = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  pricePerKg?: number;
};

export function ServicesSection({ initialCategories = [] }: { initialCategories?: Category[] }) {
  const [categories, setCategories] = useState(initialCategories);

  const load = useCallback(async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"}/categories/active`,
        { cache: "no-store" },
      );
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.data)) setCategories(json.data);
    } catch {
      // Keep showing the last loaded services on silent background failure.
    }
  }, []);

  useLiveRefetch(load);

  return (
    <section className="bg-[#10182e] py-20 text-white sm:py-24">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[12px] font-semibold tracking-[0.34em] text-white/72 uppercase">Our Services</p>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Services built around real community needs.
            </h2>
            <p className="mt-5 text-base leading-8 text-white/72">
              The platform connects residents, operators, and administrators around a cleaner collection workflow.
            </p>
          </div>
          <Link
            href="/services"
            className="group inline-flex items-center gap-2 text-sm font-medium text-[#e7b48f] transition hover:text-white"
          >
            View services
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <div
                key={category._id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur"
              >
                {category.image ? (
                  <div className="relative h-48 w-full">
                    <SafeImage
                      src={category.image}
                      alt={category.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className="p-7">
                  <h3 className="text-xl font-semibold tracking-tight text-white">{category.name}</h3>
                  <p className="mt-3 text-sm leading-7 text-white/72">{category.description}</p>
                  {category.pricePerKg ? (
                    <p className="mt-3 text-sm font-medium text-[#e7b48f]">
                      ৳{category.pricePerKg} / kg
                    </p>
                  ) : null}
                  <Link
                    href="/dashboard/request-pickup"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#c86a42] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#b85d39]"
                  >
                    Request Pickup
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-14 rounded-2xl border border-white/10 bg-white/[0.05] p-7 text-sm text-white/65">
            Services are loading. Please make sure the backend server is running.
          </p>
        )}
      </Container>
    </section>
  );
}