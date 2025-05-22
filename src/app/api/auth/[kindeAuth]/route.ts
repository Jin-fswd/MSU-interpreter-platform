// 파일: app/api/auth/[kindeAuth]/route.ts
import { handleAuth } from "@kinde-oss/kinde-auth-nextjs/server";

// 로그인, 콜백, 로그아웃 등 Kinde가 제공하는 모든 엔드포인트를 자동 처리
export const GET = handleAuth();
export const POST = handleAuth();
