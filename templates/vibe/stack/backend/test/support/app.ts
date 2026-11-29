import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/app.module.js';
import { configureApp } from '@/common/configure-app.js';
import { PrismaService } from '@/database/prisma.service.js';

export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

/** Empty every table so each test starts from a known state. Add new tables here. */
export async function resetDatabase(app: INestApplication) {
  await app.get(PrismaService).$executeRawUnsafe('TRUNCATE TABLE "orders" RESTART IDENTITY CASCADE');
}
