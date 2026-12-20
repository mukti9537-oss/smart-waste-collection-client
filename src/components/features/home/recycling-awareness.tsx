import { Container } from "@/components/shared/container";
import { Leaf, Recycle, Sprout, Trash2 } from "lucide-react";

const awarenessCards = [
  {
    title: "Why Recycling Matters",
    description:
      "Recycling reduces landfill waste, saves energy and protects our rivers and soil from harmful pollution.",
    icon: Recycle,
  },
  {
    title: "Sort Before You Throw",
    description:
      "Separate plastic, paper, glass and metal at home. Clean, sorted waste is easier and safer to recycle.",
    icon: Trash2,
  },
  {
    title: "Reduce Everyday Waste",
    description:
      "Carry a reusable bag, avoid single-use plastic and compost kitchen waste to cut down what you throw away.",
    icon: Leaf,
  },
  {
    title: "A Greener Community",
    description:
      "Every kilogram recycled means less pollution and a cleaner, healthier neighbourhood for everyone.",
    icon: Sprout,
  },
];

export function RecyclingAwareness() {
  return (
    <section className="bg-[#10182e] py-20 text-white sm:py-24">
      <Container>
        <div className="max-w-2xl">
          <p className="text-[12px] font-semibold tracking-[0.3em] text-[#d9a27d] uppercase">
            Recycling Awareness
          </p>
          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Small habits, a cleaner planet.
          </h2>
          <p className="mt-5 text-base leading-8 text-white/65">
            Proper waste sorting and recycling keep our environment clean and turn today&apos;s waste
            into tomorrow&apos;s resources.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {awarenessCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition duration-300 hover:border-[#c86a42]/35"
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-[#c86a42]/14 text-[#e7b48f] ring-1 ring-[#c86a42]/20">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-8 text-xl font-semibold tracking-tight">{card.title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/58">{card.description}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}