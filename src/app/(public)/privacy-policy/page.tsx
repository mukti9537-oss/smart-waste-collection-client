import { Container } from "@/components/shared/container";

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-[#10182e] text-white">
      <Container className="max-w-3xl py-16">
        <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <div className="mt-8 space-y-6 text-white/70 leading-7">
          <section>
            <h2 className="text-xl font-semibold text-white">Information We Collect</h2>
            <p>
              We collect your name, email address, phone number, pickup address and waste
              collection details when you register and request a pickup.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">How We Use Your Information</h2>
            <p>
              Your information is used to schedule waste pickups, assign operators, process
              payments and send you collection updates.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">Data Protection</h2>
            <p>
              Your password is stored securely and never shared. Payment details are processed
              by our payment provider and are not stored on our servers.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-white">Contact</h2>
            <p>For privacy questions, email us at support@ecocollect.com.</p>
          </section>
        </div>
      </Container>
    </main>
  );
}