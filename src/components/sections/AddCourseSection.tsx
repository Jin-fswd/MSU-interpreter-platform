"use client";

import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import ImageUpload from "@/components/ui/imageUpload";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { getTags } from "@/db/queries/tags";
import { Tag } from "@/db/schema";
import ProgramFormSection from "./ProgramFormSection";
import QuizFormSection from "./QuizFormSection";
import IntegratedFormSection from "./IntegratedFormSection";
import { IoClose } from "react-icons/io5";
import { CiCircleCheck, CiCircleRemove } from "react-icons/ci";
import { Chapter } from "@/types/Chapter";
import Image from "next/image";
import {
  getCourseById,
  getChaptersWithContent,
  getTagsByCourseId,
  getQuizWithQuestionsAndOptions,
} from "@/db/queries/courses";

interface props {
  handleCloseAddCourse: () => void;
  applyCourseChange: () => void;
  courseId?: number;
}

interface ErrorMessages {
  courseName?: string;
  fileUrl?: string;
  courseDescription?: string;
  courseTags?: string;
  price?: string;
  duration?: string;
  formError?: string;
}

export default function AddCourse({
  handleCloseAddCourse,
  applyCourseChange,
  courseId,
}: props) {
  const [disableBtn, setDisableBtn] = useState(true);
  const [tags, setTags] = useState<Tag[]>([]);
  const [showPopup, setShowPopup] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [selectedType, setSelectedType] = useState<
    "program" | "quiz" | "integrated" | ""
  >("");
  const [formData, setFormData] = useState<{
    courseName: string;
    fileUrl: string | File | null;
    courseDescription: string;
    courseTags: string[];
    price: number;
    duration: number;
    certificateEnabled: boolean;
  }>({
    courseName: "",
    fileUrl: null as File | null,
    courseDescription: "",
    courseTags: [],
    price: 0,
    duration: 0,
    certificateEnabled: false,
  });
  const [error, setError] = useState<ErrorMessages>({
    courseName: "",
    fileUrl: "",
    courseDescription: "",
    courseTags: "",
    price: "",
    duration: "",
    formError: "",
  });

  const [chapters, setChapters] = useState<Chapter[]>([]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleImageSelect = (file: File | null) => {
    setFormData(() => ({
      ...formData,
      fileUrl: file,
    }));
  };

  const fetchTags = async () => {
    const tags = await getTags();
    setTags(tags);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchTags();

      if (courseId) {
        const [courseArr, chapterData, tagData] = await Promise.all([
          getCourseById(courseId),
          getChaptersWithContent(courseId),
          getTagsByCourseId(courseId),
        ]);

        const course = courseArr[0];

        setFormData({
          courseName: course.title,
          fileUrl: course.imageUrl,
          courseDescription: course.description,
          courseTags: tagData.map((tag) => String(tag.id)),
          price: course.price,
          duration: course.duration,
          certificateEnabled: course.certificate_enabled === 1,
        });

        const initializeChapters = await Promise.all(
          chapterData.map(async (chapter) => {
            const quizzes = await Promise.all(
              chapter.quizzes.map(async (quiz) => {
                const fullQuiz = await getQuizWithQuestionsAndOptions(quiz.id);
                return {
                  id: String(quiz.id),
                  duration: quiz.duration,
                  order: quiz.order || 1,
                  questions:
                    fullQuiz?.questions.map((question) => ({
                      id: String(question.id),
                      title: question.question_text,
                      question_type: question.question_type as
                        | "multiple_choice"
                        | "short_answer",
                      options: question.options.map((option) => ({
                        id: String(option.id),
                        text: option.option_text ?? "",
                        isCorrect: !!option.is_correct,
                        imgUrl: option.question_imgUrl ?? "",
                      })),
                    })) || [],
                };
              })
            );

            return {
              id: String(chapter.id),
              title: chapter.title,
              order: chapter.order,
              pass_score: chapter.pass_score,
              lessons: chapter.lessons.map((lesson) => ({
                id: String(lesson.id),
                title: lesson.title,
                videoUrl: lesson.video_link,
                order: lesson.order || 1,
              })),
              quizzes,
            };
          })
        );

        setChapters(initializeChapters);

        const hasQuizzes = initializeChapters.some((c) => c.quizzes.length > 0);
        const hasLessons = initializeChapters.some((c) => c.lessons.length > 0);

        // 통합강의 타입 감지: 퀴즈와 레슨이 모두 있는 경우
        if (hasQuizzes && hasLessons) {
          setSelectedType("integrated");
          setShowSummary(true);
        } else if (hasQuizzes) {
          setSelectedType("quiz");
          setShowSummary(true);
        } else if (hasLessons) {
          setSelectedType("program");
          setShowSummary(true);
        }
      }

      setDisableBtn(false);
    };

    loadData().catch(console.error);
  }, []);

  const validateForm = () => {
    let isValid = true;
    const errorMessages: ErrorMessages = {};

    if (!formData.courseName.trim()) {
      errorMessages.courseName = "Title is required.";
      isValid = false;
    } else if (formData.courseName.length > 255) {
      errorMessages.courseName = "Title is too long.";
      isValid = false;
    }

    if (!formData.courseDescription.trim()) {
      errorMessages.courseDescription = "Description is required.";
      isValid = false;
    }

    if (!formData.fileUrl) {
      errorMessages.fileUrl = "Thumbnail is required.";
      isValid = false;
    }

    if (
      formData.price === undefined ||
      formData.price === null ||
      formData.price === 0
    ) {
      errorMessages.price = "Price is required.";
      isValid = false;
    } else if (formData.price < 0) {
      errorMessages.price = "Price cannot be negative.";
      isValid = false;
    }

    if (!formData.duration || formData.duration <= 0) {
      errorMessages.duration = "Duration must be greater than 0.";
      isValid = false;
    }

    setError(errorMessages);
    return isValid;
  };

  const handleProgramSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setShowPopup(false);
    setShowSummary(true);
  };

  function convertUrlToEmbed(url: string): string {
    let videoId = "";

    if (url.includes("watch?v=")) {
      videoId = url.split("watch?v=")[1].split("&")[0];
    } else if (url.includes("youtu.be/")) {
      videoId = url.split("youtu.be/")[1].split("?")[0];
    } else if (url.includes("embed/")) {
      return url;
    }

    return `https://www.youtube.com/embed/${videoId}`;
  }

  const uploadBlobImagesInChapters = async (chapters: Chapter[]) => {
    const updatedChapters = await Promise.all(
      chapters.map(async (chapter) => {
        const updatedQuizzes = await Promise.all(
          chapter.quizzes.map(async (quiz) => {
            const updatedQuestions = await Promise.all(
              quiz.questions.map(async (question) => {
                const updatedOptions = await Promise.all(
                  question.options.map(async (option) => {
                    if (option.imgUrl && option.imgUrl.startsWith("blob:")) {
                      const blob = await fetch(option.imgUrl).then((res) =>
                        res.blob()
                      );
                      const file = new File([blob], `${Date.now()}.png`, {
                        type: blob.type,
                      });

                      const fileForm = new FormData();
                      fileForm.append("file", file);

                      const res = await fetch("/api/courses/uploads", {
                        method: "POST",
                        body: fileForm,
                      });

                      const data = await res.json();
                      return {
                        ...option,
                        imgUrl: data.filePath,
                      };
                    }

                    return option;
                  })
                );
                return {
                  ...question,
                  options: updatedOptions,
                };
              })
            );
            return {
              ...quiz,
              questions: updatedQuestions,
            };
          })
        );
        return {
          ...chapter,
          quizzes: updatedQuizzes,
        };
      })
    );

    return updatedChapters;
  };

  function mergeDuplicateQuizzes(chapters: Chapter[]): Chapter[] {
    return chapters.map((chapter) => {
      if (chapter.quizzes.length <= 1) return chapter;

      const baseQuiz = chapter.quizzes[0];
      for (let i = 1; i < chapter.quizzes.length; i++) {
        baseQuiz.questions.push(...chapter.quizzes[i].questions);
      }

      return {
        ...chapter,
        quizzes: [baseQuiz],
      };
    });
  }

  const handleUpdate = async () => {
    setDisableBtn(true);

    if (!validateForm()) {
      setDisableBtn(false);
      return;
    }

    try {
      let uploadedFilePath = "";

      // 썸네일 파일 업로드
      if (formData.fileUrl instanceof File) {
        const fileForm = new FormData();
        fileForm.append("file", formData.fileUrl);

        const uploadRes = await fetch("/api/courses/uploads", {
          method: "POST",
          body: fileForm,
        });

        const uploadData = await uploadRes.json();
        uploadedFilePath = uploadData.filePath;
      } else if (typeof formData.fileUrl === "string") {
        uploadedFilePath = formData.fileUrl;
      }

      // 기본 코스 정보 업데이트
      const formDataWithFilePath = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((v) => {
            formDataWithFilePath.append(key, v);
          });
        } else if (value instanceof Date) {
          formDataWithFilePath.append(key, value.toISOString());
        } else if (value !== null && value !== undefined) {
          formDataWithFilePath.append(key, value.toString());
        }
      });
      formDataWithFilePath.append("imagePath", uploadedFilePath);
      formDataWithFilePath.append("courseId", String(courseId));

      const updateRes = await fetch("/api/courses/update", {
        method: "PUT",
        body: formDataWithFilePath,
      });

      if (!updateRes.ok) throw new Error("Failed to update course");

      const processedChapters = await uploadBlobImagesInChapters(chapters);

      const mergedChapters = mergeDuplicateQuizzes(processedChapters);

      // 커리큘럼 업데이트 요청
      const curriculumRes = await fetch("/api/courses/program/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          courseId,
          chapters: mergedChapters,
          duration: formData.duration,
        }),
      });

      if (!curriculumRes.ok) throw new Error("Failed to update curriculum");

      console.log("✅ Course and curriculum successfully updated!");
      if (curriculumRes.ok) {
        applyCourseChange();
        handleCloseAddCourse();
      }
    } catch (error) {
      console.error("Error:", error);
      setError((prev) => ({
        ...prev,
        formError:
          error instanceof Error ? error.message : "Failed to update course",
      }));
    } finally {
      setDisableBtn(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDisableBtn(true);

    if (!validateForm()) {
      setDisableBtn(false);
      return;
    }

    try {
      const file = formData.fileUrl as File;
      let uploadedFilePath = "";

      if (file instanceof File) {
        const fileForm = new FormData();
        fileForm.append("file", file);

        // 썸네일 이미지 먼저 서버에 저장.
        const uploadRes = await fetch("/api/courses/uploads", {
          method: "POST",
          body: fileForm,
        });

        const uploadData = await uploadRes.json();
        uploadedFilePath = uploadData.filePath;
      }

      const formDataWithFilePath = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((v) => {
            formDataWithFilePath.append(key, v);
          });
        } else if (value instanceof Date) {
          formDataWithFilePath.append(key, value.toISOString());
        } else if (value !== null && value !== undefined) {
          formDataWithFilePath.append(key, value.toString());
        }
      });

      // FormData 에 저장한 이미지 경로 추가.
      if (formDataWithFilePath) {
        formDataWithFilePath.append("imagePath", uploadedFilePath);
      }

      const createRes = await fetch("/api/courses/create", {
        method: "POST",
        body: formDataWithFilePath,
      });

      if (createRes.ok) {
        const data = await createRes.json();

        const courseId = data.id;

        // Chapters 안에 question option 에 imageUrl이 있을시에 그 이미지 또한 서버에 저장.
        const processedChapter = await uploadBlobImagesInChapters(chapters);

        const storeCurriculum = await fetch("/api/courses/program/create", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            courseId,
            chapters: processedChapter,
            duration: formData.duration,
          }),
        });

        if (storeCurriculum.ok) {
          console.log("course successfully created.");
          applyCourseChange();
          handleCloseAddCourse();
        }
      } else {
        throw new Error("Failed to create course.");
      }
    } catch (error) {
      console.error("Error:", error);
      setError((prev) => ({
        ...prev,
        formError:
          error instanceof Error ? error.message : "Failed to create course.",
      }));
      setDisableBtn(false);
    } finally {
      setDisableBtn(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 mb-12">
      <div className="flex flex-col gap-12 w-full h-full py-8 md:px-6 rounded-lg bg-white items-center justify-center text-black">
        {showPopup && selectedType === "program" && (
          <div className="fixed inset-0 flex items-end md:items-center justify-center z-20 overflow-y-auto">
            <div
              className="absolute inset-0 bg-black opacity-50"
              onClick={handleClosePopup}
            ></div>
            <div className="z-30 bg-white rounded-t-lg md:rounded-lg w-full md:mx-8 max-h-[90vh] overflow-hidden relative">
              <button
                onClick={handleClosePopup}
                className="absolute top-3 right-4 z-50"
              >
                <IoClose size={23} />
              </button>
              <div className="overflow-y-auto max-h-[calc(90vh-90px)]">
                <form onSubmit={handleProgramSubmit}>
                  <ProgramFormSection
                    chapters={chapters}
                    setChapters={setChapters}
                  />
                </form>
              </div>
            </div>
          </div>
        )}
        {showPopup && selectedType === "quiz" && (
          <div className="fixed inset-0 flex items-end md:items-center justify-center z-20 overflow-y-auto">
            <div
              className="absolute inset-0 bg-black opacity-50"
              onClick={handleClosePopup}
            ></div>
            <div className="z-30 bg-white rounded-t-lg md:rounded-lg w-full md:mx-8 max-h-[90vh] overflow-hidden relative">
              <button
                onClick={handleClosePopup}
                className="absolute top-3 right-4 z-50"
              >
                <IoClose size={23} />
              </button>
              <div className="overflow-y-auto max-h-[calc(90vh-90px)]">
                <form onSubmit={handleProgramSubmit}>
                  <QuizFormSection
                    chapters={chapters}
                    setChapters={setChapters}
                  />
                </form>
              </div>
            </div>
          </div>
        )}
        {showPopup && selectedType === "integrated" && (
          <div className="fixed inset-0 flex items-end md:items-center justify-center z-20 overflow-y-auto">
            <div
              className="absolute inset-0 bg-black opacity-50"
              onClick={handleClosePopup}
            ></div>
            <div className="z-30 bg-white rounded-t-lg md:rounded-lg w-full md:mx-8 max-h-[90vh] overflow-hidden relative">
              <button
                onClick={handleClosePopup}
                className="absolute top-3 right-4 z-50"
              >
                <IoClose size={23} />
              </button>
              <div className="overflow-y-auto max-h-[calc(90vh-90px)]">
                <form onSubmit={handleProgramSubmit}>
                  <IntegratedFormSection
                    chapters={chapters}
                    setChapters={setChapters}
                  />
                </form>
              </div>
            </div>
          </div>
        )}
        <h1 className="font-semibold text-3xl md:text-4xl text-center">
          {courseId ? "Edit Course" : "Create New Course"}
        </h1>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 md:gap-6 w-full h-full md:text-2xl"
        >
          <div className="flex flex-row gap-2 w-full">
            <div className="flex flex-col flex-1 gap-2">
              <label htmlFor="courseName">Title</label>
              {error.courseName && (
                <p className="text-red-500 text-sm">{error.courseName}</p>
              )}
              <Input
                id="courseName"
                name="courseName"
                type="text"
                placeholder="course name"
                value={formData.courseName}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="flex flex-col flex-1 gap-2">
            <label htmlFor="courseImage">Thumbnail</label>
            {error.fileUrl && (
              <p className="text-red-500 text-sm">{error.fileUrl}</p>
            )}
            <ImageUpload
              fileUrl={formData.fileUrl}
              onImageSelect={handleImageSelect}
            />
          </div>
          <div className="flex flex-col flex-1 gap-2">
            <label htmlFor="courseDescription">Description</label>
            {error.courseDescription && (
              <p className="text-red-500 text-sm">{error.courseDescription}</p>
            )}
            <Textarea
              id="courseDescription"
              name="courseDescription"
              placeholder="course description"
              value={formData.courseDescription}
              onChange={handleChange}
            />
          </div>
          <div className="w-full flex flex-col md:flex-row gap-2">
            <div className="flex flex-col flex-1 gap-2">
              <label htmlFor="courseName">Price</label>
              {error.price && (
                <p className="text-red-500 text-sm">{error.price}</p>
              )}
              <Input
                id="coursePrice"
                name="price"
                type="number"
                placeholder="course price($)"
                value={formData.price}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col flex-1 gap-2">
              <label htmlFor="courseName">Duration</label>
              {error.duration && (
                <p className="text-red-500 text-sm">{error.duration}</p>
              )}
              <Input
                id="courseDuration"
                name="duration"
                type="number"
                placeholder="Enter duration in minutes (e.g. 90)"
                value={formData.duration}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="w-full flex flex-col md:flex-row gap-2">
            <div className="flex flex-col flex-1 gap-2">
              <label htmlFor="courseTags">Tags</label>
              {error.courseTags && (
                <p className="text-red-500 text-sm">{error.courseTags}</p>
              )}
              {tags.map((tag) => (
                <div key={tag.id} className="flex items-center space-x-2">
                  <Checkbox
                    checked={formData.courseTags.includes(String(tag.id))}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setFormData({
                          ...formData,
                          courseTags: [...formData.courseTags, String(tag.id)],
                        });
                      } else {
                        setFormData({
                          ...formData,
                          courseTags: formData.courseTags.filter(
                            (id) => id !== String(tag.id)
                          ),
                        });
                      }
                    }}
                  />
                  <label className="text-lg">{tag.tag_name}</label>
                </div>
              ))}
            </div>

            {/* Certificate Settings */}
            <div className="flex flex-col gap-2">
              <label htmlFor="certificateEnabled">Certificate Settings</label>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="certificateEnabled"
                  checked={formData.certificateEnabled}
                  onCheckedChange={(checked) => {
                    setFormData({
                      ...formData,
                      certificateEnabled: Boolean(checked),
                    });
                  }}
                />
                <label htmlFor="certificateEnabled" className="text-lg">
                  Enable Certificate for this course
                </label>
              </div>
              <p className="text-sm text-gray-600">
                Check this box to allow learners to receive a certificate after
                completing all videos.
              </p>
            </div>
          </div>

          <div className="w-full flex flex-col gap-4">
            {!showSummary ? (
              <div className="flex flex-col gap-2">
                <label htmlFor="courseTags">
                  What kind of Course do you want to create?
                </label>
                <RadioGroup
                  className="text-lg"
                  onValueChange={(value: string) => {
                    setSelectedType(value as "program" | "quiz" | "integrated");
                    setShowPopup(true);
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="program" id="r1" />
                    <label htmlFor="r1">Program (Videos Only)</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="quiz" id="r2" />
                    <label htmlFor="r2">Quiz (Questions Only)</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="integrated" id="r3" />
                    <label htmlFor="r3">
                      Integrated Course (Videos + Quizzes)
                    </label>
                  </div>
                </RadioGroup>
              </div>
            ) : selectedType === "program" ? (
              <>
                <h2 className="font-semibold text-2xl md:text-3xl text-center">
                  Course Summary
                </h2>
                <div className="relative flex flex-col gap-2 border border-gray-300 rounded-md p-3 max-h-[500px] overflow-y-auto">
                  <Button
                    onClick={() => {
                      setShowSummary(false);
                      setShowPopup(true);
                    }}
                    className="absolute top-3 right-4 z-50 bg-[#7a8468] hover:bg-[#5F6A52]"
                  >
                    Edit
                  </Button>
                  {chapters.map((chapter, i) => (
                    <span key={i} className="list-disc pl-5">
                      <p className="text-xl font-semibold">
                        Chapter {i + 1}: {chapter.title}
                      </p>
                      {chapter.lessons.map((lesson, j) => (
                        <div key={lesson.id}>
                          <p className="text-xl">
                            Lesson {j + 1}: {lesson.title}
                          </p>
                          <div className="w-full max-w-[640px] mx-auto rounded-md overflow-hidden aspect-[16/9]">
                            <iframe
                              src={convertUrlToEmbed(lesson.videoUrl)}
                              frameBorder="0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="w-full h-full"
                              title={lesson.title}
                            />
                          </div>
                        </div>
                      ))}
                    </span>
                  ))}
                </div>
              </>
            ) : selectedType === "integrated" ? (
              <>
                <h2 className="font-semibold text-2xl md:text-3xl text-center">
                  Integrated Course Summary
                </h2>
                <div className="relative flex flex-col gap-2 border border-gray-300 rounded-md p-3 max-h-[500px] overflow-y-auto">
                  <Button
                    onClick={() => {
                      setShowSummary(false);
                      setShowPopup(true);
                    }}
                    className="absolute top-3 right-4 z-50 bg-[#7a8468] hover:bg-[#5F6A52]"
                  >
                    Edit
                  </Button>
                  {chapters.map((chapter, i) => (
                    <div
                      key={i}
                      className="border-l-4 border-blue-500 pl-4 mb-4"
                    >
                      <p className="text-xl font-semibold mb-3">
                        Chapter {i + 1}: {chapter.title}
                        <span className="text-sm text-gray-500 ml-2">
                          (Pass Score: {chapter.pass_score || 0}%)
                        </span>
                      </p>

                      <div className="space-y-3">
                        {[
                          ...chapter.lessons.map((lesson, idx) => ({
                            kind: "lesson" as const,
                            key: lesson.id ?? `lesson-${idx}`,
                            order: lesson.order ?? Number.POSITIVE_INFINITY,
                            idx,
                            lesson,
                          })),
                          ...chapter.quizzes.map((quiz, idx) => ({
                            kind: "quiz" as const,
                            key: quiz.id ?? `quiz-${idx}`,
                            order: quiz.order ?? Number.POSITIVE_INFINITY,
                            idx,
                            quiz,
                          })),
                        ]
                          .sort((a, b) => {
                            if (a.order !== b.order) return a.order - b.order;
                            // tie-breaker to keep render stable
                            if (a.kind !== b.kind)
                              return a.kind === "lesson" ? -1 : 1;
                            return a.idx - b.idx;
                          })
                          .map((item) =>
                            item.kind === "lesson" ? (
                              <div
                                key={item.key}
                                className="p-3 bg-blue-50 rounded-md border-l-4 border-blue-400"
                              >
                                <p className="text-lg font-medium text-blue-700">
                                  📹 Video: {item.lesson.title}
                                </p>
                                <div className="w-full max-w-[480px] mx-auto rounded-md overflow-hidden aspect-[16/9] mt-2">
                                  <iframe
                                    src={convertUrlToEmbed(item.lesson.videoUrl)}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="w-full h-full"
                                    title={item.lesson.title}
                                  />
                                </div>
                              </div>
                            ) : (
                              <div
                                key={item.key}
                                className="p-3 bg-green-50 rounded-md border-l-4 border-green-400"
                              >
                                <p className="text-lg font-medium text-green-700">
                                  ❓ Quiz ({item.quiz.questions.length} questions)
                                </p>
                                <div className="mt-2 space-y-2">
                                  {item.quiz.questions.map((question, qIndex) => (
                                    <div key={question.id} className="text-sm">
                                      <p className="font-medium">
                                        Q{qIndex + 1}: {question.title}
                                      </p>
                                      <ul className="text-xs space-y-1 mt-1 ml-4">
                                        {question.options.map((option) => (
                                          <li
                                            key={option.id}
                                            className="flex items-start gap-2"
                                          >
                                            {option.isCorrect ? (
                                              <CiCircleCheck
                                                className="text-green-500 mt-0.5"
                                                size={14}
                                              />
                                            ) : (
                                              <CiCircleRemove
                                                className="text-red-500 mt-0.5"
                                                size={14}
                                              />
                                            )}
                                            <span>{option.text}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )
                          )}
                      </div>

                      {chapter.lessons.length === 0 &&
                        chapter.quizzes.length === 0 && (
                          <p className="text-gray-500 italic">
                            No content added yet
                          </p>
                        )}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="font-semibold text-2xl md:text-3xl text-center">
                  Quiz Summary
                </h2>
                <div className="relative flex flex-col gap-2 border border-gray-300 rounded-md p-3 max-h-[500px] overflow-y-auto">
                  <Button
                    onClick={() => {
                      setShowSummary(false);
                      setShowPopup(true);
                    }}
                    className="absolute top-3 right-4 z-50 bg-[#7a8468] hover:bg-[#5F6A52]"
                  >
                    Edit
                  </Button>
                  {chapters.map((chapter, i) => (
                    <span key={i} className="list-disc pl-5">
                      <p className="text-2xl font-semibold">
                        Chapter {i + 1}: {chapter.title}
                      </p>
                      {chapter.quizzes.map((quiz, index) => (
                        <div key={quiz.id}>
                          {quiz.questions.map((question) => (
                            <div key={question.id}>
                              <p className="text-lg font-medium">
                                Q{index + 1}: {question.title}
                              </p>
                              <ul className="text-lg space-y-2">
                                {question.options.map((option) => (
                                  <li
                                    key={option.id}
                                    className="flex items-start gap-2"
                                  >
                                    {option.isCorrect ? (
                                      <CiCircleCheck
                                        className="text-green-500 mt-1"
                                        size={22}
                                      />
                                    ) : (
                                      <CiCircleRemove
                                        className="text-red-500 mt-1"
                                        size={22}
                                      />
                                    )}
                                    <div>
                                      <p>{option.text}</p>
                                      {option.imgUrl && (
                                        <div className="w-full max-w-[300px] mt-2 rounded-md overflow-hidden">
                                          <Image
                                            src={option.imgUrl}
                                            alt="option preview"
                                            className="w-full object-cover"
                                            width={300}
                                            height={200}
                                          />
                                        </div>
                                      )}
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      ))}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="w-full flex flex-col md:flex-row gap-2 mt-4">
            {courseId ? (
              <Button
                type="button"
                onClick={handleUpdate}
                disabled={disableBtn}
                className="w-full h-full md:w-1/2 rounded-full bg-[#7a8468] hover:bg-[#5F6A52] font-semibold md:text-xl py-2 md:py-4"
              >
                Update Course
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={disableBtn}
                className="w-full h-full md:w-1/2 rounded-full bg-[#7a8468] hover:bg-[#5F6A52] font-semibold md:text-xl py-2 md:py-4"
              >
                Create Course
              </Button>
            )}
            {/* 이전 페이지로 돌아가는 로직 필요. */}
            <Button
              type="button"
              variant="outline"
              onClick={handleCloseAddCourse}
              disabled={disableBtn}
              className="w-full h-full md:w-1/2 rounded-full border-primary-green text-primary-green hover:bg-[#7a8468] hover:text-white font-semibold md:text-xl py-2 md:py-4"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
