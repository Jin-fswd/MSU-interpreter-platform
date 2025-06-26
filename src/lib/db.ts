import "@/lib/global-error-handler";

import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const client = postgres(process.env.POSTGRES_URL!, {
  max: 10, // 최대 연결 수를 10으로 제한
  idle_timeout: 20, // 20초 후 유휴 연결 해제
  max_lifetime: 60 * 30, // 30분 후 연결 해제
});
export const db = drizzle(client);
