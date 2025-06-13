-- 수료증 발급 여부 컬럼 추가
ALTER TABLE "courses" ADD COLUMN "certificate_enabled" integer DEFAULT 0 NOT NULL; 