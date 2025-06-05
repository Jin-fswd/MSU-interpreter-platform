import { db } from "../lib/db";
import { usersTable, rolesTable } from "./schema";
import { eq } from "drizzle-orm";

async function migrateUserRoles() {
  // 1. 모든 role name/id 매핑 가져오기
  const roles = await db.select().from(rolesTable);
  const roleMap: Record<string, number> = {};
  for (const role of roles) {
    roleMap[role.name.toLowerCase()] = role.id;
  }

  // 2. 기존 users 데이터에서 role 문자열이 남아있는 경우 role_id로 업데이트
  // (role 컬럼이 이미 삭제된 경우, 아래 코드는 usersTable의 role_id만 업데이트)
  const users = await db.select().from(usersTable);
  for (const user of users) {
    // role 컬럼이 남아있다면 user.role, 아니면 기본값 'customer'로 처리
    // @ts-ignore
    const roleName = (user.role || "customer").toLowerCase();
    const role_id = roleMap[roleName] || roleMap["customer"];
    await db
      .update(usersTable)
      .set({ role_id })
      .where(eq(usersTable.id, user.id));
  }
  console.log("users 테이블의 role_id 마이그레이션 완료");
}

migrateUserRoles().then(() => process.exit(0));
