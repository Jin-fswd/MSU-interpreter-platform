"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

interface TestimonialData {
    name: string;
    title: string;
    quote: string;
    image: string;
}

interface CarouselProps {
    testimonials: TestimonialData[];
}

function useIsMobile() {
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const media = window.matchMedia("(max-width: 768px)");
        const handler = () => setIsMobile(media.matches);
        handler();
        media.addEventListener("change", handler);
        return () => media.removeEventListener("change", handler);
    }, []);
    return isMobile;
}

export default function TestimonialCarousel({ testimonials }: CarouselProps) {
    const isMobile = useIsMobile();
    const itemsPerSlide = isMobile ? 1 : 3;
    const [currentSlide, setCurrentSlide] = useState(0);
    const totalSlides = Math.ceil(testimonials.length / itemsPerSlide);

    const getVisibleTestimonials = () => {
        const startIndex = currentSlide * itemsPerSlide;
        return testimonials.slice(startIndex, startIndex + itemsPerSlide);
    };

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
    };

    const goToSlide = (index: number) => {
        setCurrentSlide(index);
    };

    useEffect(() => {
        const interval = setInterval(() => {
            nextSlide();
        }, 10000);
        return () => clearInterval(interval);
    }, [currentSlide]);

    return (
        <section id="testimonial" className="w-full py-4 bg-white">
            <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                    <h2 className="text-3xl text-black md:text-4xl font-bold text-center mb-4">
                        Testimonial for Mason's interpreting
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Trusted by professionals in healthcare, technology, and more.
                    </p>
                </div>

                <div data-aos="fade-up" className="relative">
                    <button
                        onClick={prevSlide}
                        className="absolute -left-4 top-1/2 transform -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow hover:bg-gray-100"
                        aria-label="Previous slide"
                    >
                        ←
                    </button>

                    <div className="overflow-hidden">
                        <div className="flex transition-transform duration-500 ease-in-out">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
                                {getVisibleTestimonials().map((t) => (
                                    <div
                                        className="bg-white p-6 rounded-xl shadow-md border text-center flex flex-col items-center gap-4"
                                    >
                                        <p className="italic text-gray-700 text-sm">"{t.quote}"</p>
                                        <div className="flex items-center gap-4 mt-4">
                                            <Image
                                                src={t.image}
                                                alt={t.name}
                                                width={48}
                                                height={48}
                                                className="w-12 h-12 rounded-full object-cover"
                                            />
                                            <div className="text-left">
                                                <p className="font-semibold text-sm">{t.name}</p>
                                                <p className="text-green-600 text-xs">{t.title}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={nextSlide}
                        className="absolute -right-4 top-1/2 transform -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow hover:bg-gray-100"
                        aria-label="Next slide"
                    >
                        →
                    </button>
                </div>

                <div className="flex justify-center items-center mt-10 space-x-2">
                    {Array.from({ length: totalSlides }).map((_, index) => (
                        <button
                            key={index}
                            onClick={() => goToSlide(index)}
                            className={`transition-all duration-300 ${index === currentSlide
                                ? "w-8 h-2 bg-[#717F64]"
                                : "w-2 h-2 bg-gray-300"
                                } rounded-full`}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
