import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './common/configure-app.js';
import { setupSwagger } from './common/swagger.js';
import { env } from './config/env.js';

const app = await NestFactory.create(AppModule);
configureApp(app);
setupSwagger(app); // docs at /docs
await app.listen(env.PORT);
