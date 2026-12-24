"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SafeImage } from "@/components/shared/safe-image";
import type { WasteCategory } from "@/lib/public-api";
import { useLiveRefetch } from "@/lib/use-live-refetch";

interface FeatureCardsProps {
  categories: WasteCategory[];
  error: string | null;
}

function CategoryImage({ category }: { category: WasteCategory }) {
  if (category.image) {
    return (
      <SafeImage
        src={category.image}
        alt={category.name}
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        className="object-cover transition duration-500 group-hover:scale-[1.02]"
      />
    );
  }

  return (
    <div className="absolute inset-0 flex items-end bg-[linear-gradient(160deg,#6f5a4a_0%,#4e3f3a_45%,#2a3042_100%)] p-6">
      <div className="flex size-14 items-center justify-center rounded-full bg-white/10 text-white/80 ring-1 ring-white/20 backdrop-blur-sm">
        <Leaf className="size-7" />
      </div>
    </div>
  );
}

export function FeatureCards({ categories, error }: FeatureCardsProps) {
  const [liveCategories, setLiveCategories] = useState(categories);
  const [liveError, setLiveError] = useState(error);

  const load = useCallback(async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"}/categories/active`,
        { cache: "no-store" },
      );
      const json = await res.json();
      if (Array.isArray(json.data)) {
        setLiveCategories(json.data);
        setLiveError(null);
      }
    } catch {
      // Keep showing the last loaded categories on silent background failure.
    }
  }, []);

  useLiveRefetch(load);

  const displayCategories = liveCategories.slice(0, 3);

  return (
    <section className="relative bg-[#10182e] py-16 text-white sm:py-20">
      <Container>
        <div className="mb-10">
          <p className="text-[12px] font-semibold tracking-[0.34em] text-white/72 uppercase">
            Explore Waste Categories
          </p>
        </div>

        {liveError ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 text-sm text-white/72 backdrop-blur">
            <p className="font-medium text-white">Could not load categories</p>
            <p className="mt-2 text-white/72">{liveError}</p>
          </div>
        ) : displayCategories.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center backdrop-blur">
            <p className="text-base font-medium text-white">No waste categories available yet.</p>
            <p className="mt-2 text-sm text-white/72">
              Categories added by the admin will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-3 md:gap-7">
            {displayCategories.map((category) => (
              <article key={category._id} className="group">
                <div className="relative aspect-[4/3.35] overflow-hidden rounded-[10px] bg-white/5">
                  <CategoryImage category={category} />
                </div>
                <h3 className="mt-6 text-[1.6rem] font-bold tracking-[0.01em] text-white uppercase">
                  {category.name}
                </h3>
                <p className="mt-3 max-w-[340px] text-[15px] leading-7 text-white/72">
                  {category.description || "Learn how to sort and recycle this type of waste responsibly."}
                </p>
                <Link
                  href="/waste-categories"
                  className="mt-5 inline-flex items-center text-[15px] font-medium text-[#e7b48f] underline decoration-[#c86a42]/60 underline-offset-4 transition hover:text-white hover:decoration-white/60"
                >
                  Learn More
                </Link>
              </article>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
