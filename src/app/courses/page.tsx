import Card from "@/components/ui/Card";
import cardData from "../mockData";

export default function CoursesPage() {
    return (
        <div className="w-full max-w-6xl mx-auto px-4 mb-12 text-black">
            <div className="flex flex-col justify-center items-center my-12">
                <h1 className="text-5xl font-semibold">Courses</h1>
                <span className="text-center my-6">
                    Explore UTIP’s professional training programs designed for interpreters and translators. Our courses combine practical knowledge, industry insights, and real-world scenarios to help you thrive in the language services field.
                </span>
            </div>

            <div className="flex justify-center items-center grid grid-cols-3 gap-8">
                {/* 나중에 auth 다 만들면, 로그인 상태 확인 후에 가격 혹은 start learning 보여주도록 바꿔야 할듯. */}
                {cardData.map((data) => (
                    <Card
                        key={data.id}
                        title={data.title}
                        description={data.description}
                        buttonText={data.buttonText}
                        imageSrc={data.imageSrc}
                        id={data.id}
                    />
                ))}
            </div>
        </div>
    );
}