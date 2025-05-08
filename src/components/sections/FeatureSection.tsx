"use client";

import FeatureCard from "@/components/ui/FeatureCard";

interface FeatureData {
  id: number;
  title: string;
  description: string;
  iconComponent?: React.ReactNode;
}

interface FeatureSectionProps {
  features: FeatureData[];
}

export default function FeatureSection({ features }: FeatureSectionProps) {
  return (
    <section className="w-full py-16 bg-[#FAFAFF]">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature) => (
            <FeatureCard
              key={feature.id}
              title={feature.title}
              description={feature.description}
              iconComponent={feature.iconComponent}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
