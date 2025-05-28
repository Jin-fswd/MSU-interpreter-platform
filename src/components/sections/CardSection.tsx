"use client";

import { useState, useEffect, useCallback } from "react";
import Card from "@/components/ui/Card";
import { Course } from "@/db/schema";

interface CardWithPurchaseStatus extends Course {
  isPurchased?: boolean;
}

interface CardSectionProps {
  cards: CardWithPurchaseStatus[];
}

// 유저가 로그인 했을때 => getAllCoursesWithPurchaseStatus로 코스 구매 이력 확인후에  buttonText={course.isPurchased ? "Start Learning" : "Add to Cart"}
// 유저가 로그인 안했을때 => 가격, "Add to Cart" 둘다 보여주기.

export default function CardSection({ cards }: CardSectionProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = Math.ceil(cards.length / 3);

  // 3개씩 보여주는 슬라이드 페이지네이션
  const getVisibleCards = () => {
    const startIndex = currentSlide * 3;
    return cards.slice(startIndex, startIndex + 3);
  };

  // 다음 슬라이드로 이동
  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  }, [totalSlides]);

  // 이전 슬라이드로 이동
  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  // 특정 슬라이드로 이동
  const goToSlide = (slideIndex: number) => {
    setCurrentSlide(slideIndex);
  };

  // 자동 슬라이드 (5초마다)
  useEffect(() => {
    const interval = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => clearInterval(interval);
  }, [nextSlide, currentSlide]);

  return (
    <section className="w-full py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-semibold text-[#171740] mb-3">
            Our Courses
          </h2>
          <p className="text-lg text-[#242464]">
            Discover our specialized interpreter training courses
          </p>
        </div>

        {/* 슬라이더 내비게이션 버튼 */}
        <div className="relative">
          <button
            onClick={prevSlide}
            className="absolute -left-4 top-1/2 transform -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-md hover:bg-gray-100"
            aria-label="Previous slide"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-[#171740]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          {/* 카드 컨테이너 */}
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(0%)` }}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
                {getVisibleCards().map((card) => (
                  <Card
                    key={card.id}
                    id={card.id}
                    title={card.title}
                    description={card.description}
                    buttonText={card?.isPurchased ? "Start Learning" : "Add to Cart"}
                    price={card.price}
                    imageSrc={card.imageUrl}
                  />
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={nextSlide}
            className="absolute -right-4 top-1/2 transform -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-md hover:bg-gray-100"
            aria-label="Next slide"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-[#171740]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>

        {/* 슬라이드 인디케이터 (Dot Navigation) */}
        <div className="flex justify-center items-center mt-10 space-x-2">
          {Array.from({ length: totalSlides }).map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`transition-all duration-300 ${index === currentSlide
                ? "w-8 h-2 bg-[#717F64]" // 현재 슬라이드는 긴 바 형태
                : "w-2 h-2 bg-gray-300" // 다른 슬라이드는 원형 점
                } rounded-full`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
