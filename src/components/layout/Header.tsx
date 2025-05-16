"use client";

import Image from "next/image";
import { useState } from "react";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="w-full border-b bg-gray-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <a href="/">
            <Image
              src="/images/logo/logo1.png"
              alt="UTIP logo"
              width={150}
              height={150}
            />
          </a>
        </div>

        {/* 모바일 메뉴 버튼 */}
        <button
          className="lg:hidden flex items-center"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={
                mobileMenuOpen
                  ? "M6 18L18 6M6 6l12 12"
                  : "M4 6h16M4 12h16M4 18h16"
              }
            />
          </svg>
        </button>

        {/* 데스크탑 메뉴 */}
        <nav className="hidden lg:flex flex-1 justify-left">
          <ul className="flex gap-6 text-[15px] text-[#3a3a5a] font-medium">
            <li>
              <a href="whats-utip" className="hover:text-[#6b7280]">
                What's UTIP
              </a>
            </li>
            <li>
              <a href="/instructors" className="hover:text-[#6b7280]">
                Instructors
              </a>
            </li>
            <li>
              <a href="/courses" className="hover:text-[#6b7280]">
                Courses
              </a>
            </li>
            <li>
              <a href="/contact-us" className="hover:text-[#6b7280]">
                Contact Us
              </a>
            </li>
          </ul>
        </nav>

        {/* 데스크탑 버튼 영역 */}
        <div className="hidden lg:flex items-center gap-3 justify-end">
          <span className="text-gray-600 text-sm">Log in</span>
          <button className="bg-[#717F64] text-white rounded-md px-4 py-2 text-sm font-semibold hover:bg-[#6b7a5e] transition">
            Primary action
          </button>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      {mobileMenuOpen && (
        <div className="lg:hidden py-4 px-4 bg-white border-t">
          <nav className="flex flex-col">
            <ul className="flex flex-col gap-4 text-[15px] text-[#3a3a5a] font-medium mb-4">
              <li>
                <a href="/whats-utip" className="hover:text-[#6b7280] block py-2">
                  What's UTIP
                </a>
              </li>
              <li>
                <a href="/instructors" className="hover:text-[#6b7280] block py-2">
                  Instructors
                </a>
              </li>
              <li>
                <a href="/courses" className="hover:text-[#6b7280] block py-2">
                  Courses
                </a>
              </li>
              <li>
                <a href="/contact-us" className="hover:text-[#6b7280] block py-2">
                  Contact Us
                </a>
              </li>
            </ul>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 text-sm">Log in</span>
              <button className="bg-[#717F64] text-white rounded-md px-4 py-2 text-sm font-semibold hover:bg-[#6b7a5e] transition">
                Primary action
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
