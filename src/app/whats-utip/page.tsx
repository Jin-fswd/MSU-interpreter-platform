import { FaGraduationCap, FaUsers, FaHandshake } from "react-icons/fa";

export default function AboutPage() {
  return (
    <div className="mb-16 pt-10 bg-gradient-to-b from-[#f7fafc] to-white min-h-screen">
      <div className="flex flex-col items-center justify-center mb-12">
        <h1 className="text-5xl md:text-6xl font-extrabold text-[#7a8468] drop-shadow-sm tracking-tight mb-4">
          What&apos;s MSU?
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl text-center mt-2">
          Welcome to MSU INSTITUDE, the global community for language professionals.
        </p>
      </div>
      <div className="px-6 md:px-12 lg:px-24 max-w-6xl mx-auto">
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
      <div className="flex flex-col md:flex-row items-stretch justify-center gap-10 px-6 md:px-12 lg:px-24 max-w-6xl mx-auto mt-16">
        {/* Card 1: Mission */}
        <div className="flex-1 bg-white rounded-2xl shadow-md p-8 flex flex-col items-center text-center border-t-4 border-[#7a8468] min-w-0">
          <FaUsers size={40} className="text-[#7a8468] mb-4" />
          <h3 className="text-xl font-bold mb-2 text-[#666F5B]">Our Mission</h3>
          <p className="text-gray-700">
            <span className="font-semibold text-[#7a8468]">
            MSU INSTITUDE 
            </span>{" "}
            is dedicated to breaking down language barriers worldwide. We focus
            on education, community building, and connecting language service
            providers with freelance translators and interpreters.
          </p>
        </div>
        {/* Card 2: Education & Training */}
        <div className="flex-1 bg-white rounded-2xl shadow-md p-8 flex flex-col items-center text-center border-t-4 border-[#93A186] min-w-0">
          <FaGraduationCap size={40} className="text-[#93A186] mb-4" />
          <h3 className="text-xl font-bold mb-2 text-[#666F5B]">
            Education & Training
          </h3>
          <p className="text-gray-700">
            We educate and train freelance translators and interpreters,
            equipping them with the skills and knowledge to provide high-quality
            language services to clients and Limited English Proficient (LEP)
            individuals.
          </p>
        </div>
        {/* Card 3: Connection & Community */}
        <div className="flex-1 bg-white rounded-2xl shadow-md p-8 flex flex-col items-center text-center border-t-4 border-[#666F5B] min-w-0">
          <FaHandshake size={40} className="text-[#666F5B] mb-4" />
          <h3 className="text-xl font-bold mb-2 text-[#666F5B]">
            Connection & Community
          </h3>
          <p className="text-gray-700">
            We bridge the gap between service providers and freelancers,
            fostering a collaborative environment and offering a platform for
            sharing values, experiences, and insights—building a community
            dedicated to equality and accessibility.
          </p>
        </div>
      </div>
      <div className="w-full px-6 md:px-12 lg:px-24 max-w-6xl mx-auto mt-16">
        <div className="bg-[#f7fafc] rounded-2xl shadow py-10 text-lg leading-relaxed text-gray-800 text-center flex flex-col items-center">
          <span className="inline-block bg-[#7a8468] text-white px-4 py-2 rounded-full font-semibold mb-4">
            Our Vision
          </span>
          <p className="max-w-2xl">
            At MSU INSTITUDE, we are committed to breaking down language barriers and
            creating a world where language services are truly ubiquitous.
            Through education, community, and connection, we believe we can make
            this vision a reality.
          </p>
        </div>
      </div>
    </div>
  );
}
