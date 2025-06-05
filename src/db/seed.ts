import { db } from "../lib/db";
import { rolesTable } from "./schema";

async function seedRoles() {
  await db
    .insert(rolesTable)
    .values([{ name: "admin" }, { name: "instructor" }, { name: "customer" }])
    .onConflictDoNothing();
  console.log("roles 테이블 기본 데이터 삽입 완료");
}

seedRoles().then(() => process.exit(0));
