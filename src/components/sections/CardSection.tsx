"use client";

import Card from "@/components/ui/Card";

interface CardData {
  id: number;
  title: string;
  description: string;
  buttonText: string;
  imageSrc: string;
  isNew?: boolean;
}

interface CardSectionProps {
  cards: CardData[];
}

export default function CardSection({ cards }: CardSectionProps) {
  return (
    <section className="w-full py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {cards.map((card) => (
            <Card
              key={card.id}
              title={card.title}
              description={card.description}
              buttonText={card.buttonText}
              imageSrc={card.imageSrc}
              isNew={card.isNew}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
