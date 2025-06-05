"use client";

import Image from "next/image";
import { useState, useRef, useEffect } from "react";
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
  const [dropdownOpen, setDropdownOpen] = useState(false);
  // 모바일/데스크탑 공용으로 사용할 ref
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { isAuthenticated, user } = useKindeBrowserClient();
  const [userRole, setUserRole] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (user?.email) {
      fetch(`/api/user-role?email=${encodeURIComponent(user.email)}`)
        .then((res) => res.json())
        .then((data) => {
          setUserRole(data.role);
        });
    }
  }, [user?.email]);

  // 드롭다운 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  // Gravatar blank/identicon 등 기본 이미지는 이니셜로 대체
  const isBlankPicture = (url?: string | null) => {
    if (!url) return true;
    return url.includes("d=blank") || url.includes("d=identicon");
  };
  const getInitial = () => {
    // user 타입 확장: firstname, username이 있을 수 있음
    type ExtendedUser = typeof user & { firstname?: string; username?: string };
    const extendedUser = user as ExtendedUser;
    return (
      user?.given_name?.[0]?.toUpperCase() ||
      extendedUser.firstname?.[0]?.toUpperCase() ||
      extendedUser.username?.[0]?.toUpperCase() ||
      user?.email?.[0]?.toUpperCase() ||
      "U"
    );
  };

  return (
    <header className="w-full border-b bg-gray-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        {/* 좌측: 햄버거 메뉴 (모바일만) */}
        <div className="lg:hidden flex items-center">
          <button
            className="flex items-center"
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
        </div>

        {/* 중앙: 로고 */}
        <div className="flex-1 flex justify-center items-center">
          <Link href="/">
            <Image
              src="/images/logo/f_3.png"
              alt="UTIP logo"
              width={75}
              height={75}
            />
          </Link>
        </div>

        {/* 우측: 프로필+Cart (모바일만) */}
        <div className="lg:hidden flex items-center relative">
          {isAuthenticated ? (
            <>
              <button
                className="focus:outline-none"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-label="Open user menu"
              >
                {!user?.picture || isBlankPicture(user.picture) ? (
                  <div className="w-10 h-10 rounded-full bg-[#717f64] flex items-center justify-center text-lg font-bold text-white border-2 border-blue-200 shadow">
                    {getInitial()}
                  </div>
                ) : (
                  <Image
                    src={user.picture}
                    alt="Profile"
                    width={40}
                    height={40}
                    className="rounded-full border-2 border-blue-200 shadow w-10 h-10 object-cover"
                  />
                )}
              </button>
              <Link
                href="/cart"
                className="ml-2 relative group hover:bg-gray-200 px-1.5 py-1.5 rounded-md"
                aria-label="Cart"
              >
                <FaCartShopping className="text-xl text-black" />
              </Link>
              {dropdownOpen && (
                <div
                  ref={dropdownRef}
                  className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50"
                >
                  {userRole &&
                    (userRole.toLowerCase() === "admin" ||
                      userRole === "1") && (
                      <Link
                        href="/admin"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setDropdownOpen(false)}
                      >
                        Admin Page
                      </Link>
                    )}
                  <Link
                    href="/dashboard"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => setDropdownOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/my-challenges"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => setDropdownOpen(false)}
                  >
                    My Challenges
                  </Link>
                  <div className="border-t my-1"></div>
                  <LogoutLink className="block px-4 py-2 text-red-500 hover:bg-gray-100">
                    Logout
                  </LogoutLink>
                </div>
              )}
            </>
          ) : (
            <RegisterLink className="bg-[#717F64] text-white rounded-md px-4 py-2 text-sm font-semibold hover:bg-[#6b7a5e] transition">
              Sign up
            </RegisterLink>
          )}
        </div>

        {/* 데스크탑 메뉴/버튼 영역 (기존대로) */}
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
        <div className="hidden lg:flex items-center gap-3 justify-end">
          {isAuthenticated ? (
            <div
              className="flex items-center gap-3 relative"
              ref={dropdownRef} // ❗️ 데스크탑 드롭다운에도 ref 유지
            >
              <Link
                href="/cart"
                className="relative group hover:bg-gray-200 px-1.5 py-1.5 rounded-md"
              >
                <FaCartShopping className="text-xl text-black" />
              </Link>
              <button
                className="focus:outline-none"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-label="Open user menu"
              >
                {!user?.picture || isBlankPicture(user.picture) ? (
                  <div className="w-10 h-10 rounded-full bg-[#717f64] flex items-center justify-center text-lg font-bold text-white border-2 border-blue-200 shadow">
                    {getInitial()}
                  </div>
                ) : (
                  <Image
                    src={user.picture}
                    alt="Profile"
                    width={40}
                    height={40}
                    className="rounded-full border-2 border-blue-200 shadow w-10 h-10 object-cover"
                  />
                )}
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                  {userRole && userRole.toLowerCase() === "admin" && (
                    <Link
                      href="/admin"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Admin Page
                    </Link>
                  )}
                  <Link
                    href="/dashboard"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => setDropdownOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/my-challenges"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => setDropdownOpen(false)}
                  >
                    My Challenges
                  </Link>
                  <div className="border-t my-1"></div>
                  <LogoutLink className="block px-4 py-2 text-red-500 hover:bg-gray-100">
                    Logout
                  </LogoutLink>
                </div>
              )}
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
            </ul>
            {/* 로그인/회원가입 버튼 제거 (로그아웃 상태) */}
          </nav>
        </div>
      )}
    </header>
  );
}
