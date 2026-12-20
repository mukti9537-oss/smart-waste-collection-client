import { Container } from "@/components/shared/container";

export default function TermsPage() {
  return (
    <main className="bg-[#10182e] text-white">
      <Container className="max-w-3xl py-16">
        <h1 className="text-4xl font-bold tracking-tight">Terms and Conditions</h1>
        <div className="mt-8 space-y-6 text-white/70 leading-7">
          <section>
            <h2 className="text-xl font-semibold text-white">Service</h2>
            <p>
              EcoCollect provides waste pickup scheduling, collection and recycling services
              in active service areas.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">Payments</h2>
            <p>
              The final fee is calculated from the actual collected weight and the category
              price per kg. Payment is required after collection.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">Cancellations</h2>
            <p>
              You may cancel a request before collection. Collected waste cannot be returned.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">Contact</h2>
            <p>For questions, email us at support@ecocollect.com.</p>
          </section>
        </div>
      </Container>
    </main>
  );
}