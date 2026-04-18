CREATE TABLE "faqs" (
	"id" serial PRIMARY KEY NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" integer DEFAULT 1 NOT NULL,
	"created_at" text DEFAULT current_timestamp NOT NULL,
	"updated_at" text DEFAULT current_timestamp NOT NULL
);
--> statement-breakpoint
INSERT INTO "faqs" ("question", "answer", "sort_order", "is_active")
VALUES
	(
		'Is the course approved by NBCMI/CCHI?',
		'Yes, a certificate from this course is acknowledged by both CCHI and NBCMI, to meet the 40-hour medical interpreting education requirements!' || E'\n\n' ||
		'However, strictly speaking, organizations such as NBCMI and CCHI do not approve/endorse/recommend courses. For a more detailed answer to this question, kindly check out my video on this topic.',
		1,
		1
	),
	(
		'What''s the difference between the MIPCP and Rosetta MIPCP?',
		'Rosetta MIPCP is a course, designed exclusively for interpreters working with our partner company, Rosetta Languages. If you are not with Rosetta Languages, you should purchase the original MIPCP.',
		2,
		1
	),
	(
		'I speak ______ language. Can your course train ______ language speaking interpreters?',
		'Yes, absolutely! The MIPCP is language-neutral and delivered in English only, which aligns with NBCMI and CCHI''s requirements. It focuses on the fundamental concepts and knowledge of interpreting, which can be applied to any language pair, assuming you already have sufficient language proficiency in both languages.' || E'\n\n' ||
		'As a trainer who has successfully trained hundreds of interpreters speaking over 20 different languages, I confirm it is absolutely possible to learn the basics of interpreting without focusing on the languages themselves!',
		3,
		1
	),
	(
		'Can I get a discount? Will there be any promotions?',
		'No, discounts are never offered and there will never be any "promotions" where you will see a lower price in the future. This is because I try to spend less time on marketing, and more time actually helping my students. So, it is my promise to you that the price you pay today is guaranteed to be the lowest!',
		4,
		1
	),
	(
		'I would like to speak with Mason directly to ask some questions. Can we schedule a meeting?',
		'Due to the high volume of requests, I started to politely decline meeting requests from prospective students. If you have general questions about the course, please watch the "Introduction Video" for course details. If you still have questions after, email would be the best way to receive the most-thorough and timely response from me. Please note, you will be able to book a meeting with me once you complete the course to request a letter of recommendation.',
		5,
		1
	),
	(
		'Is there a course syllabus?',
		'Yes, you can check the syllabus here or check the course description page.',
		6,
		1
	),
	(
		'Can I see the sample certificate?',
		'Yes, a sample certificate is available on the course description page.',
		7,
		1
	),
	(
		'What is the refund policy?',
		'A full refund (minus the approximately 4% Stripe processing fee, subject to change) is offered within one year of the purchase date with no questions asked, as long as your certificate has not been issued.' || E'\n\n' ||
		'No refund is issued if the certificate has been issued or if one year has passed since the purchase.',
		8,
		1
	),
	(
		'Do I become a certified medical interpreter once I complete this course?',
		'No, completion of this course makes you "qualified," not "certified." You must take and pass exams at a certifying organization (like NBCMI or CCHI) to be certified. The course certificate meets the training requirement for those exams.',
		9,
		1
	),
	(
		'Can you fail this course?',
		'No, there is technically no failing this course, since you have unlimited attempts for all quizzes and practice exams. It just takes time and effort!',
		10,
		1
	),
	(
		'I don''t live in the U.S or Canada. Can I take this course?',
		'Yes, you can! Your location does not matter as the course can be purchased and accessed anywhere in the world. However, if your goal is to be certified through NBCMI or CCHI, your location might matter depending on which certification you are going for. I highly recommend checking out my YouTube videos on Medical Interpreter Certification.',
		11,
		1
	),
	(
		'English is not my first language. Can I still take this course?',
		'Yes, but please note that becoming an interpreter generally requires strong proficiency in listening, reading, writing, and speaking both English and your target language. Not sure if your English is good enough? Try watching the lecture videos on my YouTube channel for free and see if you can understand the lecture materials!',
		12,
		1
	),
	(
		'What''s the difference between the NBCMI Practice Written Exam #1 and #2?',
		'Both exams follow the NBCMI written exam format but contain different questions. Practice Exam #2 includes more difficult "medical knowledge" questions than Practice Exam #1. There is no way of knowing how difficult the actual exam is, but if you are able to comfortably pass both #1 and #2, I believe you will most likely do just fine for your written exam.',
		13,
		1
	);
