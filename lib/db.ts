import { neon } from '@neondatabase/serverless';
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL 환경변수가 필요합니다.');
export const sql = neon(process.env.DATABASE_URL);
