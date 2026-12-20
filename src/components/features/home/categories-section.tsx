import Link from "next/link";
import { ArrowRight, Leaf, PackageOpen } from "lucide-react";
import { Container } from "@/components/shared/container";
import type { WasteCategory } from "@/lib/public-api";

interface CategoriesSectionProps {
  categories: WasteCategory[];
  error: string | null;
}

export function CategoriesSection({ categories, error }: CategoriesSectionProps) {
  return (
    <section className="border-t border-white/8 bg-[#18162a] py-20 text-white sm:py-24">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.32em] text-[#d6a889] uppercase">Waste Categories</p>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Sort better. Recycle more.
            </h2>
            <p className="mt-5 text-base leading-8 text-white/60">
              Explore the recyclable materials accepted by the platform and learn what belongs in each category.
            </p>
          </div>
          <Link
            href="/waste-categories"
            className="group inline-flex items-center gap-2 text-sm font-medium text-[#e3b79a] transition hover:text-[#f0cfba]"
          >
            All categories
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {error ? (
          <div className="mt-12 rounded-2xl border border-red-400/20 bg-red-400/5 p-6 text-sm text-red-200">
            <p className="font-medium text-red-100">Could not load categories</p>
            <p className="mt-2 text-red-200/80">{error}</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-white/5 text-white/50">
              <PackageOpen className="size-5" />
            </div>
            <p className="mt-4 text-base font-medium text-white/85">No waste categories available yet.</p>
            <p className="mt-2 text-sm text-white/50">
              Categories added by the admin will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {categories.map((category) => (
              <div
                key={category._id}
                className="group rounded-2xl border border-white/8 bg-white/[0.03] p-6 transition duration-300 hover:border-[#d6a889]/20 hover:bg-white/[0.05]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-[#c96b4f]/12 text-[#e3a98a] ring-1 ring-[#c96b4f]/20">
                    <Leaf className="size-5" />
                  </div>
                  <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-white/45">
                    {category.pricePerKg > 0 ? `$${category.pricePerKg}/kg` : "Rate TBD"}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-semibold tracking-tight text-white">{category.name}</h3>
                <p className="mt-2 min-h-[48px] text-sm leading-7 text-white/55">
                  {category.description || "Recyclable material category accepted for collection."}
                </p>

                {category.examples && category.examples.length > 0 ? (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {category.examples.slice(0, 3).map((example) => (
                      <span
                        key={example}
                        className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-white/55 ring-1 ring-white/8"
                      >
                        {example}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-5 text-xs text-white/35">Examples will appear when added.</p>
                )}
              </div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
