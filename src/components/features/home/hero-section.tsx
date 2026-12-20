import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/shared/container";

function RecyclingSymbol() {
  return (
    <div className="relative mx-auto w-full max-w-[420px] sm:max-w-[560px] lg:max-w-[760px]">
      <Image
        src="/recycle-reference.png"
        alt="3D recycling symbol"
        width={760}
        height={760}
        className="drop-shadow-2xl"
        priority
      />
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="relative overflow-hidden text-white">
      {/* Smooth diagonal gradient: deep navy left, dark brown middle, burnt orange top-right */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)]" />

      <Container className="relative grid min-h-[92svh] items-center gap-10 pb-14 pt-32 lg:grid-cols-[0.95fr_1.05fr] lg:gap-4 lg:pb-16 lg:pt-36">
        <div className="max-w-[600px] pb-6 lg:pb-10">
          <p className="text-[11px] font-semibold tracking-[0.34em] text-white/72 uppercase sm:text-[12px]">
            Smart Waste Collection &amp; Recycling
          </p>

          <h1 className="mt-7 max-w-[560px] text-[2.6rem] leading-[1.02] font-bold tracking-[-0.03em] text-white sm:text-[3.4rem] lg:text-[4rem]">
            <span className="block">Turn Your Waste</span>
            <span className="block">Into a Better</span>
            <span className="block">Future.</span>
          </h1>

          <p className="mt-7 max-w-[520px] text-[16px] leading-7 text-white/72 sm:text-[17px]">
            Schedule convenient waste collection, recycle responsibly, and help build a cleaner, more sustainable
            community.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/dashboard"
              className="group inline-flex items-center gap-3 rounded-[14px] bg-[#c86a42] px-7 py-3.5 text-[16px] font-medium text-white transition duration-200 hover:bg-[#b85d39]"
            >
              Request Waste Pickup
              <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-3 rounded-[14px] border border-white/35 bg-transparent px-7 py-3.5 text-[16px] font-medium text-white transition duration-200 hover:bg-white/10"
            >
              Explore Services
            </Link>
          </div>
        </div>

        <div className="relative flex items-center justify-center pb-2 lg:pb-4">
          <RecyclingSymbol />
        </div>
      </Container>
    </section>
  );
}