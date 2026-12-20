import { getActiveCategories } from "@/lib/public-api";
import {
  CtaSection,
  FeatureCards,
  HeroSection,
  HowItWorks,
  ServicesSection,
  WhyChooseUs,
} from "@/components/features/home";

export default async function HomePage() {
  const { categories, error } = await getActiveCategories();

  return (
    <main>
      <HeroSection />
      <FeatureCards categories={categories} error={error} />
      <HowItWorks />
      <ServicesSection />
      <WhyChooseUs />
      <CtaSection />
    </main>
  );
}
