"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  RegisterLink,
  LoginLink,
  LogoutLink,
} from "@kinde-oss/kinde-auth-nextjs/components";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { FaCartShopping } from "react-icons/fa6";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, user } = useKindeBrowserClient();

  return (
    <header className="w-full border-b bg-gray-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3 mr-10">
          <Link href="/">
            <Image
              src="/images/logo/f_3.png"
              alt="UTIP logo"
              width={75}
              height={75}
            />
          </Link>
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
              <Link href="/whats-utip" className="hover:text-[#6b7280]">
                What&apos;s UTIP
              </Link>
            </li>
            <li>
              <Link href="/instructors" className="hover:text-[#6b7280]">
                Instructors
              </Link>
            </li>
            <li>
              <Link href="/courses" className="hover:text-[#6b7280]">
                Courses
              </Link>
            </li>
            <li>
              <Link href="/contact-us" className="hover:text-[#6b7280]">
                Contact Us
              </Link>
            </li>
          </ul>
        </nav>

        {/* 데스크탑 버튼 영역 */}
        <div className="hidden lg:flex items-center gap-3 justify-end">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link href="/cart" className="relative group hover:bg-gray-200 px-1.5 py-1.5 rounded-md">
                <FaCartShopping className="text-xl text-black" />
              </Link>
              <span className="text-[#717F64] text-sm font-semibold">
                Welcome! {user?.given_name ? `, ${user.given_name}` : "!"}
              </span>
              <LogoutLink className="bg-[#717F64] text-white rounded-md px-4 py-2 text-sm font-semibold hover:bg-[#6b7a5e] transition">
                Logout
              </LogoutLink>
            </div>
          ) : (
            <>
              <LoginLink className="text-gray-600 text-sm hover:underline">
                Sign in
              </LoginLink>
              <RegisterLink className="bg-[#717F64] text-white rounded-md px-4 py-2 text-sm font-semibold hover:bg-[#6b7a5e] transition">
                Sign up
              </RegisterLink>
            </>
          )}
        </div>
      </div>

      {/* 모바일 메뉴 */}
      {mobileMenuOpen && (
        <div className="lg:hidden py-4 px-4 bg-white border-t">
          <nav className="flex flex-col">
            <ul className="flex flex-col gap-4 text-[15px] text-[#3a3a5a] font-medium mb-4">
              <li>
                <Link
                  href="/whats-utip"
                  className="hover:text-[#6b7280] block py-2"
                >
                  What&apos;s UTIP
                </Link>
              </li>
              <li>
                <Link
                  href="/instructors"
                  className="hover:text-[#6b7280] block py-2"
                >
                  Instructors
                </Link>
              </li>
              <li>
                <Link
                  href="/courses"
                  className="hover:text-[#6b7280] block py-2"
                >
                  Courses
                </Link>
              </li>
              <li>
                <Link
                  href="/contact-us"
                  className="hover:text-[#6b7280] block py-2"
                >
                  Contact Us
                </Link>
              </li>
              {isAuthenticated && (
                <li>
                  <Link href="/cart" className="flex items-center gap-2 text-[#3a3a5a] hover:text-[#6b7280]">
                    <FaCartShopping className="text-lg" />
                    <span>Cart</span>
                  </Link>
                </li>
              )}
            </ul>
            <div className="flex items-center justify-between">
              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <span className="text-[#717F64] text-sm font-semibold">
                    Welcome! {user?.given_name ? `, ${user.given_name}` : "!"}
                  </span>
                  <LogoutLink className="bg-[#717F64] text-white rounded-md px-4 py-2 text-sm font-semibold hover:bg-[#6b7a5e] transition">
                    Logout
                  </LogoutLink>
                </div>
              ) : (
                <>
                  <LoginLink className="text-gray-600 text-sm hover:underline">
                    Sign in
                  </LoginLink>
                  <RegisterLink className="bg-[#717F64] text-white rounded-md px-4 py-2 text-sm font-semibold hover:bg-[#6b7a5e] transition">
                    Sign up
                  </RegisterLink>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
