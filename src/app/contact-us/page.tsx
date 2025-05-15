'use client';

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { HiOutlineMail } from "react-icons/hi";
import { FaYoutube } from "react-icons/fa6";
import { useState } from "react";
import { z, ZodError } from "zod";

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [contactError, setContactError] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });
    const [confirmMsg, setConfirmMsg] = useState<{
        type: 'success' | 'error';
        text: string;
    } | null>(null);

    const contactSchema = z.object({
        name: z.string().min(1, "Name is required"),
        email: z.string().email("Invalid email format").trim(),
        subject: z.string().min(1, "Subject is required"),
        message: z.string().min(10, "Message must be at least 10 characters long."),
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async () => {
        try {
            contactSchema.parse(formData);


            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ formData }),
            });

            const resultMsg = await res.json();

            if (res.status === 200) {
                setConfirmMsg({ type: 'success', text: resultMsg });
            } else {
                setConfirmMsg({ type: 'error', text: resultMsg });
            }

            setContactError({
                name: '',
                email: '',
                subject: '',
                message: '',
            });
        } catch (error) {
            if (error instanceof ZodError) {
                const fieldErrors = error.flatten().fieldErrors;

                setContactError({
                    name: fieldErrors.name?.[0] || '',
                    email: fieldErrors.email?.[0] || '',
                    subject: fieldErrors.subject?.[0] || '',
                    message: fieldErrors.message?.[0] || '',
                });
            }
        }
    }

    return (
        <>
            <div className="w-full max-w-6xl mx-auto px-4 mb-12">
                <div className="flex flex-col justify-center items-center my-12">
                    <h1 className="text-5xl font-semibold">Contact Us</h1>
                    <span className="text-center my-6">
                        Do you have any questions? Send an email to info@utip.ca or fill out a form below!
                    </span>
                </div>
                <div className="w-full mb-0 md:mb-12 md:shadow-md">
                    <div className="w-full flex flex-col md:flex-row overflow-hidden border border-gray-200 md:rounded-lg p-0 md:p-[10px] rounded-t-lg">
                        <div className="flex flex-col justify-between bg-[#7a8468] text-white p-6 md:p-8 md:w-2/5 rounded-none md:rounded-sm relative overflow-hidden">
                            <div className="space-y-6 mt-2 mb-16">
                                <h2 className="text-2xl font-bold mb-6">Contact Information</h2>
                                <p className="text-gray-100 mb-6">Send an email if you have any questions!</p>
                                <div className="space-y-6 mt-12">
                                    <div className="flex items-center">
                                        <HiOutlineMail className="mr-4" size={20} />
                                        <span>info@utip.ca</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-start items-center mt-12 mb-4 relative z-10">
                                <a
                                    href="https://youtu.be/KE6sx-iILjo?si=Sf8WWHwCCHXI-b5h"
                                    target="_blank"
                                    className="bg-gray-800 rounded-full p-2 hover:bg-gray-700 transition-colors z-20"
                                >
                                    <FaYoutube size={20} />
                                </a>
                            </div>

                            <div className="absolute bottom-0 right-0 w-60 h-60 rounded-full bg-[#93A186] opacity-20 translate-x-1/4 translate-y-1/3 z-0 pointer-events-none" />
                            <div className="absolute bottom-0 right-0 w-26 h-26 rounded-full bg-[#666F5B] opacity-20 translate-x-[-7rem] translate-y-[-3rem] z-0 pointer-events-none" />
                        </div>


                        <div className="p-6 md:p-8 md:w-3/5 bg-white">
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-500">Name</label>
                                        {contactError.name && (
                                            <p className="text-red-500 text-sm">{contactError.name}</p>
                                        )}
                                        <Input
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Mason Uim"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-500">Email</label>
                                        {contactError.email && (
                                            <p className="text-red-500 text-sm">{contactError.email}</p>
                                        )}
                                        <Input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="example@example.com"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-gray-500">Subject</label>
                                    {contactError.subject && (
                                        <p className="text-red-500 text-sm">{contactError.subject}</p>
                                    )}
                                    <Input
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        placeholder="Question for Course"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-gray-500">Your message</label>
                                    {contactError.message && (
                                        <p className="text-red-500 text-sm">{contactError.message}</p>
                                    )}
                                    <Textarea
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        placeholder="Type your message here..."
                                        className="min-h-32 max-h-52 resize-none overflow-y-auto"
                                    />
                                </div>

                                {confirmMsg && (
                                    <p
                                        className={`text-sm mb-2 ${confirmMsg.type === 'success' ? 'text-green-500' : 'text-red-500'
                                            }`}
                                    >
                                        {confirmMsg.text}
                                    </p>
                                )}
                                <div className="flex justify-end mt-4 mb-12">
                                    <Button onClick={handleSubmit} className="bg-black text-sm text-white hover:bg-gray-800 px-8 py-5">
                                        Send Email
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}