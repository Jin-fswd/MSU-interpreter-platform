"use client";

import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";

export default function ClientInitAOS() {
  useEffect(() => {
    // AOS 초기화 - 단순화된 설정
    AOS.init({
      duration: 800,
      once: false,
      easing: "ease-out",
      delay: 50,
      offset: 100,
    });

    // 문제 해결을 위해 리사이즈 이벤트에서 AOS 새로고침
    window.addEventListener("resize", () => {
      AOS.refresh();
    });

    // CSS 스타일 추가
    const style = document.createElement("style");
    style.innerHTML = `
      body, html {
        background-color: white !important;
      }
      
      [data-aos^=fade][data-aos^=fade] {
        opacity: 0;
        transition-property: opacity, transform;
        background-color: transparent !important;
      }
      
      [data-aos^=fade][data-aos^=fade].aos-animate {
        opacity: 1;
        transform: none;
        background-color: transparent !important;
      }
    `;
    document.head.appendChild(style);
  }, []);

  return null;
}
