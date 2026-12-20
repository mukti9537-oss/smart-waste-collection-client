import { BadgeCheck, CalendarCheck2, Recycle, ShieldCheck } from "lucide-react";
import { Container } from "@/components/shared/container";

const reasons = [
  {
    title: "Convenient Waste Collection",
    description: "Schedule pickups around your routine with a simple request flow.",
    icon: CalendarCheck2,
  },
  {
    title: "Responsible Recycling",
    description: "Waste is sorted by category to support better recycling outcomes.",
    icon: Recycle,
  },
  {
    title: "Transparent Collection Process",
    description: "Track request progress from submission to collection with clear status updates.",
    icon: BadgeCheck,
  },
  {
    title: "Sustainable Community",
    description: "Every responsible pickup contributes to a cleaner local environment.",
    icon: ShieldCheck,
  },
];

export function WhyChooseUs() {
  return (
    <section className="bg-[#10182e] py-20 text-white sm:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="max-w-xl">
            <p className="text-[12px] font-semibold tracking-[0.3em] text-[#d9a27d] uppercase">Why Choose Us</p>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Made for people who care about where waste goes.
            </h2>
            <p className="mt-5 text-base leading-8 text-white/65">
              EcoCollect brings structure to everyday waste disposal — making it easier to act responsibly without extra
              hassle.
            </p>
            <div className="mt-10 h-px w-24 bg-gradient-to-r from-[#d9a27d] to-transparent" />
          </div>

          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
            {reasons.map((reason) => {
              const Icon = reason.icon;
              return (
                <div key={reason.title} className="flex gap-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#e7b48f]">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-white">{reason.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-white/55">{reason.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
