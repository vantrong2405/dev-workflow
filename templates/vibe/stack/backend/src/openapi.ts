// Writes openapi.json for the frontend. Run through `npm run openapi` (compiled, so decorator types exist),
// then `npm run api:types` in frontend/.
import { writeFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './common/configure-app.js';
import { buildOpenApiDocument } from './common/swagger.js';

const app = await NestFactory.create(AppModule, { logger: false });
configureApp(app);
writeFileSync('openapi.json', `${JSON.stringify(buildOpenApiDocument(app), null, 2)}\n`);
await app.close();
