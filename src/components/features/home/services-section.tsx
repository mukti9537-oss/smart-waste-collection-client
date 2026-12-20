import { ArrowRight, ClipboardList, Recycle, Truck } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/shared/container";

const services = [
  {
    title: "Waste Pickup Requests",
    description:
      "Submit pickup requests with your location, preferred schedule, and waste details through the platform.",
    icon: ClipboardList,
  },
  {
    title: "Category-Based Collection",
    description:
      "Sort waste by category so collection and recycling can be handled more efficiently and responsibly.",
    icon: Recycle,
  },
  {
    title: "Collection & Recycling Tracking",
    description:
      "Follow request progress from scheduling to collection and support transparent recycling outcomes.",
    icon: Truck,
  },
];

export function ServicesSection() {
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

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.title}
                className="rounded-2xl border border-white/10 bg-white/[0.05] p-7 backdrop-blur"
              >
                <div className="flex size-12 items-center justify-center rounded-full bg-[#c86a42]/15 text-[#e7b48f] ring-1 ring-[#c86a42]/25">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-7 text-xl font-semibold tracking-tight text-white">{service.title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/72">{service.description}</p>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-xs text-white/45">
          Service details shown here reflect the platform&apos;s core workflow. No dedicated services API is integrated
          on this page.
        </p>
      </Container>
    </section>
  );
}
