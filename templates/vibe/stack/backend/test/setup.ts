// Runs before every test file. Tests never touch the development database.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL_TEST ?? process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/app_test';
