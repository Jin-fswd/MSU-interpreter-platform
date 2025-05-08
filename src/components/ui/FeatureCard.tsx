"use client";

interface FeatureCardProps {
  title: string;
  description: string;
  iconComponent?: React.ReactNode;
}

export default function FeatureCard({
  title,
  description,
  iconComponent,
}: FeatureCardProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-full bg-[#E0E0FF] flex items-center justify-center mb-6">
        <div className="w-6 h-6">{iconComponent}</div>
      </div>
      <h3 className="text-2xl font-semibold text-[#171740] mb-2">{title}</h3>
      <p className="text-[#242464]">{description}</p>
    </div>
  );
}
