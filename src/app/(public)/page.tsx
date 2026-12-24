import { getActiveCategories } from "@/lib/public-api";
import {
  CtaSection,
  FeatureCards,
  HeroSection,
  HowItWorks,
  ServicesSection,
  WhyChooseUs,
} from "@/components/features/home";
import { RecyclingAwareness } from "@/components/features/home/recycling-awareness";

export default async function HomePage() {
  const { categories, error } = await getActiveCategories();

  return (
    <main>
      <HeroSection />
      <FeatureCards categories={categories} error={error} />
      <HowItWorks />
      <ServicesSection initialCategories={categories} />
      <WhyChooseUs />
      <RecyclingAwareness />
      <CtaSection />
    </main>
  );
}