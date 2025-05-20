import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import ImageUpload from "@/components/ui/imageUpload";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { getTags } from "@/db/queries/tags";
import { Tag } from "@/db/schema";

interface ErrorMessages {
    courseName?: string;
    fileUrl?: string;
    courseDescription?: string;
    courseTags?: string;
    price?: string;
    duration?: string;
    formError?: string;
}

export default function AddCourse() {
    const [isLoading, setIsLoading] = useState(true);
    const [tags, setTags] = useState<Tag[]>([]);
    const [formData, setFormData] = useState<{
        courseName: string;
        fileUrl: File | null;
        courseDescription: string;
        courseTags: string;
        price: number;
        duration: number;
    }>({
        courseName: "",
        fileUrl: null as File | null,
        courseDescription: "",
        courseTags: "",
        price: 0,
        duration: 0,
    });
    const [error, setError] = useState<ErrorMessages>({
        courseName: "",
        fileUrl: "",
        courseDescription: "",
        courseTags: "",
        price: "",
        duration: "",
        formError: "",
    })

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleSelectChange = (value: string) => {
        setFormData({
            ...formData,
            courseTags: value,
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

    useEffect(() => {
        const loadData = async () => {
            await fetchTags();

            setIsLoading(false);
        };

        loadData().catch(console.error);
    }, [])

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

        if (formData.price === undefined || formData.price === null || formData.price === 0) {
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

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        // setDisableBtn(true);

        if (!validateForm()) {
            // setDisableBtn(false);
            return;
        }

        try {
            const updatedFormData = new FormData();

            const file = formData.fileUrl as File;
            let uploadedFilePath = "";

            if (file instanceof File) {
                const fileForm = new FormData();
                fileForm.append("file", file);

                // 이미지 먼저 서버에 저장.
                const uploadRes = await fetch("/api/courses/uploads", {
                    method: "POST",
                    body: fileForm,
                });

                const uploadData = await uploadRes.json();
                uploadedFilePath = uploadData.filePath;
            }

            const formDataWithFilePath = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                if (value instanceof Date) {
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

                const courseId = data.id

                // 여기서 courseId 로 리다이렉트 / 혹은 이전 페이지로 리다이렉트.
                console.log('course successfully created.');
            } else {
                throw new Error("Failed to create course.");
            }
        } catch (error) {
            console.error("Error:", error);
            setError((prev) => ({
                ...prev,
                formError: error instanceof Error
                    ? error.message
                    : "Failed to create course.",
            }));
            // setDisableBtn(false);
        } finally {
            // setDisableBtn(false);
        }
    };

    return (
        <div className="w-full max-w-6xl mx-auto px-4 mb-12">
            <div className="flex flex-col gap-12 w-full h-full py-8 px-6 rounded-lg bg-white items-center justify-center text-black">
                <h1 className="font-semibold text-3xl md:text-4xl text-center">
                    Create New Course
                </h1>
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-4 md:gap-6 w-full h-full md:text-2xl"
                >
                    <div className="flex flex-row gap-2 w-full">
                        <div className="flex flex-col flex-1 gap-2">
                            <label htmlFor="courseName">Title</label>
                            {error.courseName && (
                                <p className="text-red-500 text-sm">
                                    {error.courseName}
                                </p>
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
                            <p className="text-red-500 text-sm">
                                {error.fileUrl}
                            </p>
                        )}
                        <ImageUpload
                            fileUrl={formData.fileUrl}
                            onImageSelect={handleImageSelect}
                        />
                    </div>
                    <div className="flex flex-col flex-1 gap-2">
                        <label htmlFor="courseDescription">
                            Description
                        </label>
                        {error.courseDescription && (
                            <p className="text-red-500 text-sm">
                                {error.courseDescription}
                            </p>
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
                                <p className="text-red-500 text-sm">
                                    {error.price}
                                </p>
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
                                <p className="text-red-500 text-sm">
                                    {error.duration}
                                </p>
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
                                <p className="text-red-500 text-sm">
                                    {error.courseTags}
                                </p>
                            )}
                            <Select
                                value={formData.courseTags}
                                onValueChange={handleSelectChange}
                                disabled={isLoading}
                            >
                                <SelectTrigger>
                                    <SelectValue
                                        placeholder={
                                            "Select a tag"
                                        }
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {isLoading ? (
                                        <SelectItem value="-1" disabled>
                                            loading...
                                        </SelectItem>
                                    ) : tags.length > 0 ? (
                                        tags.map((tag) => (
                                            <SelectItem
                                                key={tag.id}
                                                value={String(tag.id)}
                                            >
                                                {tag.tag_name}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem value="-1" disabled>
                                            No tags available
                                        </SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="w-full flex flex-col md:flex-row gap-2 mt-4">
                        <Button
                            type="submit"
                            className="w-full h-full md:w-1/2 rounded-full bg-[#7a8468] hover:bg-[#5F6A52] font-semibold md:text-xl py-2 md:py-4"
                        >
                            Create Course
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full h-full md:w-1/2 rounded-full border-primary-green text-primary-green hover:bg-[#7a8468] hover:text-white font-semibold md:text-xl py-2 md:py-4"
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            </div >
        </div >
    );
}