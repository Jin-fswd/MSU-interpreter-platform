import Image from "next/image";

export default function AboutPage() {
    return (
        <div className="mt-12 mb-12">
            <div className="flex justify-center items-center">
                <h1 className="text-5xl font-semibold">What&#39;s UTIP?</h1>
            </div>
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mt-12 px-6 md:px-12 lg:px-24 max-w-screen-xl mx-auto">
                <Image
                    src="/images/banner/banner1.png"
                    alt="UTIP banner"
                    width={450}
                    height={450}
                    className=""
                />
                <div className="text-center md:text-right w-full md:w-auto">
                    <h2 className="text-xl font-medium text-gray-700">
                        Welcome to UTIP – <br />
                        <span className="font-bold">Where Language Meets Purpose</span>
                    </h2>
                    <p className="text-sm text-gray-600 mt-1 max-w-md mx-auto md:mx-0">
                        Learn how we train, connect, and uplift the global community of language professionals.
                    </p>
                </div>
            </div>
            <div className="text-lg mt-12 ml-9 mr-9">
                <p>
                    Ubiquitous Translating and Interpreting Professionals, UTIP (YOU-tip), is an institution for language interpreters who are committed to breaking down language barriers and providing language services to individuals around the world. Our approach to achieving this goal is multi-faceted, with a focus on education, community building, and bridging the gap between language service providers and freelance translators and interpreters.
                </p>
                <br />
                <p>
                    One of our core activities is educating and training freelance translators and interpreters, providing them with the skills and knowledge needed to provide high-quality language services to clients and Limited English Proficient (LEP) individuals. We believe that a well-trained workforce is the key to making language services more accessible and effective for LEPs.
                </p>
                <br />
                <p>
                    In addition to education and training, we also work to bridge the gap between language service providers and freelance translators and interpreters. Our aim is to create a more collaborative and supportive environment, in which language service providers can easily find and work with talented translators and interpreters, and freelance translators and interpreters can connect with potential clients.
                </p>
                <br />
                <p>
                    Finally, we believe that community building is essential to creating a sustainable and effective language service ecosystem. We provide a platform for freelance translators and interpreters to share their values, experiences, and insights, creating a community of individuals who are dedicated to breaking down language barriers and promoting equality and accessibility.
                </p>
                <br />
                <p>
                    At UTIP, we are committed to breaking down language barriers and creating a world in which language services are truly ubiquitous. With our focus on education, community building, and bridging the gap between service providers and freelancers, we believe that we can make this vision a reality.
                </p>
            </div>
        </div>
    );
}