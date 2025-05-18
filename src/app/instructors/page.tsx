import Image from "next/image";
import { IoCheckmarkCircle } from "react-icons/io5";
import TestimonialCarousel from "@/components/sections/TestimonialCarousel";
import Link from "next/link";

const testimonials = [
    {
        name: "Maria Sol Vazquez",
        title: "Project Coordinator at CQfluency",
        image: "/images/instructors/maria.webp",
        quote: `"I had the pleasure of working with Mason as our lead Korean linguist on our latest AEP translation and proofreading project, and I can’t speak highly enough of their expertise and dedication. He demonstrated an exceptional level of attention to detail and proactively addressed potential issues before they arose, ensuring the quality and accuracy of every deliverable. Beyond his linguistic skills, Mason was consistently responsive, flexible, and always willing to go the extra mile to support the team. He has set a high standard for quality and collaboration, and I would highly recommend him for any language project requiring a skilled and committed professional."`,
    },
    {
        name: "Vanessa Hung",
        title: "Data & Insights Manager at The Coalition",
        image: "/images/instructors/vanessa.webp",
        quote: `"I had the pleasure of working with Mason on the S. Korea Xbox Game Camp mentor sessions. Mason made the sessions seamless, with his fluid translations, and ability to read the situation and understand the information we are trying to convey. I had a easy rapport with Mason, and I would not hesitate to recommend him. I hope to work with Mason again one day."
        `,
    },
    {
        name: "Jennifer Chang",
        title: "Administrative Officer at North Pacific Anadromous Fish Commission",
        image: "/images/instructors/jennifer.webp",
        quote: `"We hired Mason for a duration of 2 weeks in late October/early November 2022 to help us with Korean-English interpretation/translation, specifically for a group of Korean delegations from the Fisheries Monitoring Center, Ministry of Fisheries and Ocean of Korea, whom they visited our headquarters based in Vancouver, BC. Mason definitely went above and beyond. He's very professional, efficient, bright, and very passionate about his work. Despite of his professionalism, Mason is also very fun to work with. We definitely recommend him to anybody that is looking for a professional Korean-English interpreter/translator with exceptional experience and knowledge. I can assure you that you will not be disappointed!"
        `,
    },
    {
        name: "Phil Glennie",
        title: "Passionate business communicator focused on customer voice, product marketing, and stakeholder engagement",
        image: "/images/instructors/phil.webp",
        quote: `"Strongly recommend. Our company hired Mason for a multi day engagement that was very important to us and he did an incredible job performing interpretation between us and a team of Korean engineers on topics that sometimes became quite technical. Communication was amazing and Mason is extremely professional, skilled, and well prepared. You only need to speak to him for a few minutes to see his value. Again, highly recommend."
        `,
    },
];

export default function InstructorsPage() {
    return (
        <div
            className="mb-16 bg-gradient-to-b from-[#f7fafc] to-white min-h-screen"
        >
            <div className="flex flex-col md:flex-row items-stretch justify-center gap-10 px-6 md:px-12 lg:px-24 max-w-6xl mx-auto">
                <div data-aos="zoom-out" className="flex-1 flex mt-12 md:my-24 md:mb-64 justify-center items-center overflow-hidden min-h-[200px]">
                    <Image
                        src="/images/instructors/Mason.webp"
                        alt="Instructor Mason img"
                        width={500}
                        height={500}
                        className="w-full h-full object-contain"
                        style={{ objectFit: "contain" }}
                        priority
                    />
                </div>
                <div data-aos="zoom-in" className="flex-2 md:my-24 md:mb-64 mb-32">
                    <h1 className="text-5xl font-semibold text-black">
                        Mason Min-Soo Uim,
                        <br />
                        <p className="font-normal">
                            CMI-Korean, CoreCHI™
                        </p>
                    </h1>
                    <p className="text-lg my-6">
                        Are your interpreters "properly" trained?
                        <br />
                        Looking for an interpreter training course that’s vetted by thousands of interpreters, yet remains extremely cost-efficient?
                        <br />
                        Let me introduce ESC (Enterprise-Specific Course)—a customized interpreter training solution designed to be both engaging and highly effective.
                    </p>
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center">
                            <IoCheckmarkCircle size={26} className="text-green-700" />
                            <p className="text-xl font-medium ml-2">
                                15+ years of experience in interpreting
                            </p>
                        </div>

                        <div className="flex items-center">
                            <IoCheckmarkCircle size={26} className="text-green-700" />
                            <p className="text-xl font-medium ml-2">
                                300+ Customers
                            </p>
                        </div>
                    </div>
                    <div className="flex justify-center md:justify-start gap-4 my-6">
                        <Link
                            href="/courses"
                            className="px-6 py-4 rounded-full text-base md:text-lg font-semibold bg-[#717F64] hover:bg-[#5f6d54] text-white shadow-lg text-center transition-colors"
                        >
                            Get the Course
                        </Link>
                        <Link
                            href="#testimonial"
                            className="px-6 py-4 rounded-full text-base md:text-lg font-semibold bg-[#e5e7e0] hover:bg-[#717F64] hover:text-white text-[#171740] shadow-lg text-center transition-colors"
                        >
                            Learn More
                        </Link>
                    </div>

                </div>
            </div>
            <section id="testimonial">
                <TestimonialCarousel testimonials={testimonials} />
            </section>

            <section className="bg-[#717F64] my-12 py-20 px-6 md:px-24 relative overflow-hidden text-white">
                <div className="absolute top-[-150px] left-[-150px] w-[500px] h-[500px] rounded-full border-2 border-white/30"></div>
                <div className="absolute bottom-[-150px] right-[-150px] w-[500px] h-[500px] rounded-full border-2 border-white/30"></div>

                <div
                    data-aos="fade-up"
                    data-aos-delay="200"
                    className="flex flex-col md:flex-row justify-between items-center relative z-10 max-w-7xl mx-auto"
                >
                    <div className="text-center md:text-left mb-8 md:mb-0 max-w-2xl">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                            Ready to grow your skills?
                        </h2>
                        <p className="text-lg text-gray-100">
                            Learn directly from certified professionals and elevate your interpreting career
                            with flexible, guided online training tailored just for you.
                        </p>
                    </div>

                    <Link
                        href="/courses"
                        className="bg-white text-[#717F64] hover:bg-gray-100 px-10 py-6 rounded-full text-lg font-semibold shadow-md transition"
                    >
                        Get the course
                    </Link>
                </div>
            </section>

        </div>
    );
}