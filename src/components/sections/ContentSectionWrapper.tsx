"use client";

import ContentSection from "@/components/ui/ContentSection";

interface ContentSectionData {
  title: string;
  description: string;
  imageSrc: string;
  reversed?: boolean;
}

interface ContentSectionWrapperProps {
  sections: ContentSectionData[];
  bgColors: string[]; // 각 섹션의 배경색 클래스
}

export default function ContentSectionWrapper({
  sections,
  bgColors,
}: ContentSectionWrapperProps) {
  return (
    <>
      {sections.map((section, index) => (
        <section
          key={index}
          className={`w-full py-16 ${bgColors[index % bgColors.length]}`}
        >
          <ContentSection
            title={section.title}
            description={section.description}
            imageSrc={section.imageSrc}
            reversed={section.reversed}
          />
        </section>
      ))}
    </>
  );
}
