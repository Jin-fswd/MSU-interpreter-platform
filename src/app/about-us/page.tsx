import Image from "next/image";
import Link from "next/link";
import { FaHeadphones, FaChalkboardTeacher, FaSearch, FaLinkedin, FaYoutube } from "react-icons/fa";
import { IoCheckmarkCircle } from "react-icons/io5";
import TestimonialCarousel from "@/components/sections/TestimonialCarousel";
import LinkedInRecommendationsSection from "@/components/sections/LinkedInRecommendationsSection";

const testimonials = [
  {
    name: "Maria Sol Vazquez",
    title: "Project Coordinator at CQfluency",
    image: "/images/instructors/maria.webp",
    quote: `"I had the pleasure of working with Mason as our lead Korean linguist on our latest AEP translation and proofreading project, and I can't speak highly enough of their expertise and dedication. He demonstrated an exceptional level of attention to detail and proactively addressed potential issues before they arose, ensuring the quality and accuracy of every deliverable. Beyond his linguistic skills, Mason was consistently responsive, flexible, and always willing to go the extra mile to support the team. He has set a high standard for quality and collaboration, and I would highly recommend him for any language project requiring a skilled and committed professional."`,
  },
  {
    name: "Vanessa Hung",
    title: "Data & Insights Manager at The Coalition",
    image: "/images/instructors/vanessa.webp",
    quote: `"I had the pleasure of working with Mason on the S. Korea Xbox Game Camp mentor sessions. Mason made the sessions seamless, with his fluid translations, and ability to read the situation and understand the information we are trying to convey. I had a easy rapport with Mason, and I would not hesitate to recommend him. I hope to work with Mason again one day."`,
  },
  {
    name: "Jennifer Chang",
    title: "Administrative Officer at North Pacific Anadromous Fish Commission",
    image: "/images/instructors/jennifer.webp",
    quote: `"We hired Mason for a duration of 2 weeks in late October/early November 2022 to help us with Korean-English interpretation/translation, specifically for a group of Korean delegations from the Fisheries Monitoring Center, Ministry of Fisheries and Ocean of Korea, whom they visited our headquarters based in Vancouver, BC. Mason definitely went above and beyond. He's very professional, efficient, bright, and very passionate about his work. Despite of his professionalism, Mason is also very fun to work with. We definitely recommend him to anybody that is looking for a professional Korean-English interpreter/translator with exceptional experience and knowledge. I can assure you that you will not be disappointed!"`,
  },
  {
    name: "Phil Glennie",
    title: "Passionate business communicator focused on customer voice, product marketing, and stakeholder engagement",
    image: "/images/instructors/phil.webp",
    quote: `"Strongly recommend. Our company hired Mason for a multi day engagement that was very important to us and he did an incredible job performing interpretation between us and a team of Korean engineers on topics that sometimes became quite technical. Communication was amazing and Mason is extremely professional, skilled, and well prepared. You only need to speak to him for a few minutes to see his value. Again, highly recommend."`,
  },
  {
    name: "Agustina Luciano",
    title: "Senior Localization Project Manager",
    image: "/images/other/unnamed.png",
    quote: `"Mason is incredibly collaborative and supportive-always willing to help, never shying away from a challenge, and consistently going the extra mile without ever complaining. His analytical mindset and resourcefulness were crucial in navigating complex tasks and finding effective solutions quickly. He made a big impact not only through his work but also through his positive, can-do attitude. Any team would be lucky to have someone like Mason on board!"`,
  },
];

export default function AboutUsPage() {
  return (
    <div className="bg-gradient-to-b from-[#f7fafc] to-white min-h-screen">

      {/* ── Hero Banner ── */}
      <div className="flex flex-col items-center justify-center pt-16 pb-10 px-6">
        <h1 className="text-5xl md:text-6xl font-extrabold text-[#7a8468] drop-shadow-sm tracking-tight mb-4">
          About Us
        </h1>
      </div>

      {/* ── What's MSU Institute ── */}
      <div className="flex items-center gap-4 px-6 md:px-12 lg:px-24 max-w-6xl mx-auto mb-4">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-2xl font-bold text-[#666F5B] whitespace-nowrap">What&apos;s MSU Institute</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* ── Mission Banner ── */}
      <div className="px-6 md:px-12 lg:px-24 max-w-6xl mx-auto mt-8">
        <div className="w-full bg-gradient-to-br from-[#7a8468] to-[#93A186] rounded-2xl shadow-xl p-12 md:p-16 text-center flex flex-col items-center justify-center gap-4">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight drop-shadow">
            Where <span className="text-[#dde8d4]">Language</span> Meets{" "}
            <span className="text-[#dde8d4]">Purpose</span>
          </h2>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mt-2 leading-relaxed">
            We empower language professionals and build a global community
            together — connecting translators, interpreters, and learners
            around the world.
          </p>
        </div>
      </div>

      {/* ── Vision ── */}
      <div className="w-full px-6 md:px-12 lg:px-24 max-w-6xl mx-auto mt-16 mb-16">
        <div className="bg-[#f7fafc] rounded-2xl shadow py-10 text-lg leading-relaxed text-gray-800 text-center flex flex-col items-center">
          <span className="inline-block bg-[#7a8468] text-white px-4 py-2 rounded-full font-semibold mb-4">
            Our Vision
          </span>
          <p className="max-w-2xl">
            At MSU INSTITUTE, we are committed to breaking down language barriers and
            creating a world where language services are truly ubiquitous.
            Through education, community, and connection, we believe we can make
            this vision a reality.
          </p>
        </div>
      </div>

      {/* ── Instructor Profile ── */}
      <div className="flex flex-col md:flex-row items-stretch justify-center gap-10 px-6 md:px-12 lg:px-24 max-w-6xl mx-auto mt-4">
        <div
          data-aos="zoom-out"
          className="flex-1 flex justify-center items-center overflow-hidden min-h-[200px]"
        >
          <Image
            src="/images/instructors/Mason.webp"
            alt="Instructor Mason"
            width={500}
            height={500}
            className="w-full h-full object-contain"
            style={{ objectFit: "contain" }}
            priority
          />
        </div>
        <div data-aos="zoom-in" className="flex-2 mb-12 md:mb-0 md:my-12">
          <h2 className="text-4xl md:text-5xl font-semibold text-black">
            Mason Min-Soo Uim,
            <br />
            <span className="font-normal text-3xl md:text-4xl">CMI-Korean, CoreCHI-Performance™</span>
          </h2>
          <p className="text-lg my-6">
            Hello there!
            <br /><br />
            If you are reading this, I am sure it&apos;s because you are
            interested in learning how to become a professional interpreter
            with me. Am I right or right? Well, you are in the right place!
            <br /><br />
            Why don&apos;t I first introduce myself, so you can see if you
            believe I&apos;m the right fit to guide you through this journey?
            <br /><br />
            My name is Mason and I work as an interpreter, translator, quality
            assurance call evaluator, instructor, and YouTuber (keeping myself
            busy!).
            <br /><br />
            If you are wondering about my qualifications, please check out my
            LinkedIn page for my full career history. But in short, I have
            been...
          </p>
          <div className="flex flex-col gap-3">
            <div className="flex items-center">
              <IoCheckmarkCircle size={26} className="text-green-700 shrink-0" />
              <p className="text-xl font-medium ml-2">
                Working as a professional interpreter since 2019
              </p>
            </div>
            <div className="flex items-center">
              <IoCheckmarkCircle size={26} className="text-green-700 shrink-0" />
              <p className="text-xl font-medium ml-2">
                Training hundreds and thousands of interpreters and students
              </p>
            </div>
            <div className="flex items-center">
              <IoCheckmarkCircle size={26} className="text-green-700 shrink-0" />
              <p className="text-xl font-medium ml-2">
                Networking with leading language service providers in the industry
              </p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center items-center md:justify-start gap-4 my-6">
            <Link
              href="/courses"
              className="px-6 py-4 rounded-full text-base md:text-lg font-semibold bg-[#717F64] hover:bg-[#5f6d54] text-white shadow-lg text-center transition-colors"
            >
              Courses
            </Link>
            <Link
              href="https://www.linkedin.com/in/mason-min-soo-uim-00084777/"
              target="_blank"
              className="px-6 py-4 flex items-center gap-2 rounded-full text-base md:text-lg font-semibold bg-[#e5e7e0] hover:bg-sky-400/70 hover:text-white text-[#171740] shadow-lg text-center transition-colors"
            >
              LinkedIn
              <FaLinkedin className="text-sky-600 text-2xl" />
            </Link>
            <Link
              href="https://www.youtube.com/watch?v=KE6sx-iILjo"
              target="_blank"
              className="px-6 py-4 flex items-center gap-2 rounded-full text-base md:text-lg font-semibold bg-[#e5e7e0] hover:bg-red-400/70 hover:text-white text-[#171740] shadow-lg text-center transition-colors"
            >
              Youtube
              <FaYoutube className="text-red-600 text-2xl" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── "Or not sure yet?" Section ── */}
      <section className="w-full bg-[#f0f3ec] py-20 px-6 md:px-24 mt-8">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-3xl md:text-4xl font-bold text-[#3a3a5a] mb-4">
            Or&hellip; not quite sure yet?
          </p>
          <p className="text-xl text-gray-600">
            Here&apos;s a more detailed information:
          </p>
        </div>
      </section>

      {/* ── Three Role Cards ── */}
      <section className="w-full bg-white py-16 px-6 md:px-12 lg:px-24">
        <div className="flex flex-col md:flex-row items-stretch justify-center gap-10 max-w-6xl mx-auto">

          {/* D.1 As an interpreter */}
          <div className="flex-1 bg-[#f7fafc] rounded-2xl shadow-md p-8 flex flex-col border-t-4 border-[#7a8468] min-w-0">
            <div className="flex items-center gap-3 mb-4">
              <FaHeadphones size={36} className="text-[#7a8468] shrink-0" />
              <h3 className="text-xl font-bold text-[#666F5B]">As an interpreter</h3>
            </div>
            <ul className="flex flex-col gap-4 text-gray-700 list-none">
              <li className="flex gap-2">
                <span className="text-[#7a8468] mt-1 shrink-0">•</span>
                For the last 10 years, I worked with 8 language service providers (LSPs) as an OPI (Over-the-Phone Interpreter) and a VRI (Video Remote Interpreter), providing specialized interpretation services across diverse industries, including customer service, finance, healthcare, and legal.
              </li>
              <li className="flex gap-2">
                <span className="text-[#7a8468] mt-1 shrink-0">•</span>
                I am still actively working as an interpreter on a daily basis!
              </li>
            </ul>
          </div>

          {/* D.2 As an instructor/trainer */}
          <div className="flex-1 bg-[#f7fafc] rounded-2xl shadow-md p-8 flex flex-col border-t-4 border-[#93A186] min-w-0">
            <div className="flex items-center gap-3 mb-4">
              <FaChalkboardTeacher size={36} className="text-[#93A186] shrink-0" />
              <h3 className="text-xl font-bold text-[#666F5B]">As an instructor/trainer</h3>
            </div>
            <ul className="flex flex-col gap-4 text-gray-700 list-none">
              <li className="flex gap-2">
                <span className="text-[#93A186] mt-1 shrink-0">•</span>
                I worked as an Interpreter Trainer at Language Line Solutions (via Kelly Services in Canada), training hundreds of new interpreters. Now, I continue to train more prospective interpreters privately at MSU Institute.
              </li>
              <li className="flex gap-2">
                <span className="text-[#93A186] mt-1 shrink-0">•</span>
                I am currently working as a Lead Instructor for the Business Translation and Interpretation (Korean) course at Glenn College in Vancouver, Canada.
              </li>
            </ul>
          </div>

          {/* D.3 As a Subject Matter Expert */}
          <div className="flex-1 bg-[#f7fafc] rounded-2xl shadow-md p-8 flex flex-col border-t-4 border-[#666F5B] min-w-0">
            <div className="flex items-center gap-3 mb-4">
              <FaSearch size={36} className="text-[#666F5B] shrink-0" />
              <h3 className="text-xl font-bold text-[#666F5B]">As a Subject Matter Expert</h3>
            </div>
            <ul className="flex flex-col gap-4 text-gray-700 list-none">
              <li className="flex gap-2">
                <span className="text-[#666F5B] mt-1 shrink-0">•</span>
                I collaborate with multiple language service providers such as a Quality Assurance Language Specialist, where I monitor live and recorded calls to evaluate interpreter performance and ensure linguistic quality meets industry standards.
              </li>
            </ul>
          </div>

        </div>
      </section>

      {/* ── Student Testimonials ── */}
      <LinkedInRecommendationsSection
        title="Student Testimonials"
        subtitle="Here are some anonymous feedback received by Mason's previous trainee interpreters!"
      />

      {/* ── Professional Recommendations Carousel ── */}
      <section id="testimonial">
        <TestimonialCarousel
          testimonials={testimonials}
          title="Professional Recommendations from Mason's past clients"
          subtitle="Here are some professional recommendations for Mason's interpretation service from his past clients!"
        />
      </section>

      {/* ── CTA Banner ── */}
      <section className="bg-[#717F64] mt-12 py-20 px-6 md:px-24 relative overflow-hidden text-white">
        <div className="absolute top-[-150px] left-[-150px] w-[500px] h-[500px] rounded-full border-2 border-white/30" />
        <div className="absolute bottom-[-150px] right-[-150px] w-[500px] h-[500px] rounded-full border-2 border-white/30" />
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
              Learn directly from certified professionals and elevate your
              interpreting career with flexible, guided online training tailored
              just for you.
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
