export default function WasteCategoriesPage() {
  return (
    <main className="min-h-[70vh] bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] px-6 pb-20 pt-32 text-white">
      <div className="mx-auto max-w-5xl">
        <p className="text-[12px] font-semibold tracking-[0.34em] text-white/72 uppercase">Waste Categories</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Know what can be recycled</h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-white/72">
          Browse recyclable waste categories and learn how to sort materials responsibly.
        </p>

        <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.05] p-8 backdrop-blur">
          <p className="text-base font-medium text-white">Category details are available on the home page.</p>
          <p className="mt-3 text-sm leading-7 text-white/72">
            Active waste categories are loaded dynamically from the backend and displayed in the Explore Waste Categories
            section.
          </p>
        </div>
      </div>
    </main>
  );
}
