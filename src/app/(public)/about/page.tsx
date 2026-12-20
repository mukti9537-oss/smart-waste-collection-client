export default function AboutPage() {
  return (
    <main className="min-h-[70vh] bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] px-6 pb-20 pt-32 text-white">
      <div className="mx-auto max-w-5xl">
        <p className="text-[12px] font-semibold tracking-[0.34em] text-white/72 uppercase">About Us</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Built for cleaner communities</h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-white/72">
          EcoCollect helps residents schedule pickups, sort recyclables, and support responsible waste management with a
          simple, transparent collection experience.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { title: "Our Mission", text: "Make responsible waste collection easy and accessible for every community." },
            { title: "Our Approach", text: "Connect people, operators, and administrators through a clear pickup workflow." },
            { title: "Our Impact", text: "Encourage better sorting habits and support a cleaner, more sustainable future." },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur">
              <h2 className="text-lg font-semibold tracking-tight text-white">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-white/72">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
