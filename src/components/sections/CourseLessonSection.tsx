'use client';

import { useEffect, useState } from "react";
import YouTubePlayerSection from "./YoutubePlayerSection";

export default function CourseLessonSection({
    title,
    link,
    lessonId,
    userEmail
}: {
    title: string,
    link: string,
    lessonId: number,
    userEmail: string
}) {
    const [resumeFrom, setResumeFrom] = useState<number | null>(null);

    useEffect(() => {
        setResumeFrom(null);
        const fetchProgress = async () => {
            const res = await fetch("/api/courses/program/progress", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userEmail, lessonId }),
            });
            const data = await res.json();
            if (typeof data.resumeFrom === "number" && !isNaN(data.resumeFrom)) {
                setResumeFrom(data.resumeFrom);
            } else {
                setResumeFrom(0);
            }
        };

        fetchProgress();
    }, [lessonId, userEmail, link]);


    function extractVideoId(url: string) {
        const match = url.match(/(?:youtu\.be\/|v=)([a-zA-Z0-9_-]{11})/);
        return match ? match[1] : '';
    }

    const saveProgress = async (currentTime: number, isEnded: boolean) => {
        try {
            console.log('save hit!');
            await fetch("/api/courses/program/progress/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userEmail,
                    lessonId,
                    currentTime,
                    passed: isEnded ? 1 : 0,
                }),
            });
        } catch (err) {
            console.error("Error while storing progress data: ", err);
        }
    };

    return (
        <>
            <div className="my-4">
                <h1 className="text-black text-3xl font-bold">{title}</h1>
            </div>

            <div className="aspect-video bg-black rounded-md overflow-hidden">
                {resumeFrom !== null && (
                    <YouTubePlayerSection
                        key={lessonId}
                        resumeFrom={resumeFrom}
                        saveProgress={saveProgress}
                        videoId={extractVideoId(link)}
                    />
                )}
            </div>
        </>
    );
}
