import { ArgumentsHost, BadRequestException, Logger } from '@nestjs/common';
import { ProblemDetailsFilter } from '@/common/filters/problem-details.filter.js';

function run(exception: unknown) {
  const response = { status: vi.fn().mockReturnThis(), type: vi.fn().mockReturnThis(), json: vi.fn() };
  const host = {
    switchToHttp: () => ({ getRequest: () => ({ originalUrl: '/api/v1/orders' }), getResponse: () => response }),
  } as unknown as ArgumentsHost;
  new ProblemDetailsFilter().catch(exception, host);
  return response;
}

describe('ProblemDetailsFilter', () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  it('answers HTTP errors as problem+json', () => {
    const response = run(new BadRequestException('Bad id'));
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.type).toHaveBeenCalledWith('application/problem+json');
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Bad Request', status: 400, detail: 'Bad id', instance: '/api/v1/orders' }),
    );
  });

  it('hides the cause of unexpected errors', () => {
    const response = run(new Error('password=secret'));
    expect(response.status).toHaveBeenCalledWith(500);
    expect(JSON.stringify(response.json.mock.calls[0][0])).not.toContain('secret');
  });
});
