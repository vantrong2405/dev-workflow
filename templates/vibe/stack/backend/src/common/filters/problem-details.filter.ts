import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

export interface FieldError {
  field: string;
  message: string;
}

/** Every error leaves the API in this shape (RFC 9457, application/problem+json). */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance: string;
  errors?: FieldError[];
}

const titles: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  422: 'Unprocessable Entity',
  500: 'Internal Server Error',
};

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const body = exception instanceof HttpException ? exception.getResponse() : undefined;
    const payload = typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {};

    if (status >= 500) this.logger.error(exception instanceof Error ? exception.stack : String(exception));

    const problem: ProblemDetails = {
      type: 'about:blank',
      title: titles[status] ?? 'Error',
      status,
      // Never leak internals for unexpected errors.
      detail: status >= 500 ? 'Something went wrong.' : typeof body === 'string' ? body : (payload.detail as string) ?? (typeof payload.message === 'string' ? payload.message : undefined),
      instance: request.originalUrl,
      ...(Array.isArray(payload.errors) ? { errors: payload.errors as FieldError[] } : {}),
    };

    response.status(status).type('application/problem+json').json(problem);
  }
}
