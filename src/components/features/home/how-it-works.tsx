import { CalendarClock, ListChecks, Truck } from "lucide-react";
import { Container } from "@/components/shared/container";

const steps = [
  {
    number: "01",
    title: "Select Waste Categories",
    description: "Choose the types of recyclable materials you want to dispose of responsibly.",
    icon: ListChecks,
  },
  {
    number: "02",
    title: "Schedule a Collection",
    description: "Pick a convenient time and area for your waste pickup request.",
    icon: CalendarClock,
  },
  {
    number: "03",
    title: "Get Your Waste Collected",
    description: "Our collection team handles the pickup and supports proper recycling.",
    icon: Truck,
  },
];

export function HowItWorks() {
  return (
    <section className="bg-[#10182e] py-20 text-white sm:py-24">
      <Container>
        <div className="max-w-2xl">
          <p className="text-[12px] font-semibold tracking-[0.3em] text-[#d9a27d] uppercase">How It Works</p>
          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            A simple path to responsible recycling.
          </h2>
          <p className="mt-5 text-base leading-8 text-white/65">
            From sorting to pickup, every step is designed to make recycling easier for your home and community.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition duration-300 hover:border-[#c86a42]/35"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-[#c86a42]/14 text-[#e7b48f] ring-1 ring-[#c86a42]/20">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-mono text-sm text-white/25">{step.number}</span>
                </div>
                <h3 className="mt-8 text-xl font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/58">{step.description}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
