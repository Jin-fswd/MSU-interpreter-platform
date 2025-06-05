import "@/lib/global-error-handler"; // 경로는 실제 위치에 맞게 조정

import "dotenv/config";
import { drizzle } from "drizzle-orm/libsql";

export const db = drizzle(process.env.DB_FILE_NAME!);
