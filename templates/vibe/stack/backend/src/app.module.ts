import { Module } from '@nestjs/common';
import { controllers } from './controllers/index.js';
import { PrismaService } from './database/prisma.service.js';
import { repositories } from './repositories/index.js';
import { services } from './services/index.js';

// Adding a resource = one file per layer + one line in each layer's index.ts.
@Module({
  controllers,
  providers: [PrismaService, ...repositories, ...services],
})
export class AppModule {}
