import { execSync } from 'node:child_process';
import 'dotenv/config';

// E2E only: apply migrations to the test database once before the run.
export default function setup() {
  const url = process.env.DATABASE_URL_TEST ?? 'postgresql://postgres:postgres@localhost:5432/app_test';
  execSync('npx prisma migrate deploy', { env: { ...process.env, DATABASE_URL: url }, stdio: 'inherit' });
}
