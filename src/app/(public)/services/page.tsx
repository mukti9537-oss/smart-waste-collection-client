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

export default function ServicesPage() {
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
      </div>
    </main>
  );
}
