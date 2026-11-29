import { INestApplication, UnprocessableEntityException, ValidationError, ValidationPipe } from '@nestjs/common';
import { ProblemDetailsFilter, type FieldError } from './filters/problem-details.filter.js';
import { env } from '../config/env.js';

function flatten(errors: ValidationError[], parent = ''): FieldError[] {
  return errors.flatMap(error => {
    const field = parent ? `${parent}.${error.property}` : error.property;
    const own = Object.values(error.constraints ?? {}).map(message => ({ field, message }));
    return [...own, ...flatten(error.children ?? [], field)];
  });
}

/** Shared by main.ts and the e2e tests so tests see exactly what production serves. */
export function configureApp(app: INestApplication) {
  app.setGlobalPrefix('api/v1');
  app.enableCors({ origin: env.CORS_ORIGIN, exposedHeaders: ['Location'] });
  app.useGlobalFilters(new ProblemDetailsFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      // Body and query problems are 422 with one entry per field.
      exceptionFactory: errors =>
        new UnprocessableEntityException({ detail: 'Validation failed.', errors: flatten(errors) }),
    }),
  );
  app.enableShutdownHooks();
}
