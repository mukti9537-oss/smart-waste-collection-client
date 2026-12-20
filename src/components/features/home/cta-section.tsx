import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/shared/container";

export function CtaSection() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(115deg,#10182e_0%,#2a2630_45%,#7a412d_100%)] py-20 text-white sm:py-28">
      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[12px] font-semibold tracking-[0.3em] text-[#d9a27d] uppercase">Take Action</p>
          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            Ready to Make a Difference?
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-white/68">
            Start your recycling journey today and help create a cleaner tomorrow.
          </p>
          <div className="mt-10">
            <Link
              href="/dashboard"
              className="group inline-flex items-center gap-3 rounded-[14px] bg-[#c86a42] px-8 py-4 text-[17px] font-medium text-white transition duration-200 hover:bg-[#b85d39]"
            >
              Request Waste Pickup
              <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
