"use client";

import { useState } from "react";
import Link from "next/link";

export default function Footer() {
  const [companyOpen, setCompanyOpen] = useState(false);

  return (
    <footer className="w-full bg-[#717F64] text-white py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold mb-2">MSU Institute</h2>
            <div className="flex flex-wrap gap-4">
              <Link
                href="https://www.youtube.com/@masontheinterpreter"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="hover:opacity-80 transition-opacity"
              >
                <svg
                  className="w-6 h-6 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.418 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.56.419-7.814.419-7.814.419s-6.255 0-7.814-.419a2.505 2.505 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.417-4.814a2.507 2.507 0 0 1 1.768-1.768C5.744 5 11.998 5 11.998 5s6.255 0 7.814.418ZM15.194 12 10 15V9l5.194 3Z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
              <Link
                href="https://www.linkedin.com/in/mason-min-soo-uim-00084777/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="hover:opacity-80 transition-opacity"
              >
                <svg
                  className="w-6 h-6 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M19 0H5C2.239 0 0 2.239 0 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5V5c0-2.761-2.238-5-5-5ZM8 19H5V9h3v10ZM6.5 7.732a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5ZM20 19h-3v-5.604c0-3.368-4-3.113-4 0V19h-3V9h3v1.532c1.396-2.586 7-2.777 7 2.476V19Z" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="border-t md:border-t-0 pt-4 md:pt-0 mt-4 md:mt-0 md:text-right">
            <button
              className="flex justify-between items-center w-full text-left md:hidden"
              onClick={() => setCompanyOpen(!companyOpen)}
            >
              <h3 className="text-lg font-semibold">Navigation</h3>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-5 w-5 transition-transform ${
                  companyOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            <h3 className="text-lg font-semibold mb-4 hidden md:block">
              Navigation
            </h3>
            <ul
              className={`space-y-2 ${
                companyOpen ? "block" : "hidden md:block"
              } mt-2 md:text-right`}
            >
              <li>
                <Link href="/about-us" className="hover:underline">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:underline">
                  Courses
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="hover:underline">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/20">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left text-sm">
              © 2023 MSU Institute. All rights reserved.
            </div>
            <div className="flex flex-wrap justify-center md:justify-end gap-4 text-sm">
              <Link href="/terms-of-use" className="hover:underline">
                Terms of Use
              </Link>
              <Link href="/privacy-policy" className="hover:underline">
                Privacy Policy
              </Link>
              <Link href="/cookie-policy" className="hover:underline">
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
