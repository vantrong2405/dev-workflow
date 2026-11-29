import { toPageMeta, toSkipTake } from '@/common/utils/pagination.js';

describe('pagination', () => {
  it('turns page and limit into skip and take', () => {
    expect(toSkipTake({ page: 3, limit: 20 })).toEqual({ skip: 40, take: 20 });
  });

  it('reports at least one page, even when there are no rows', () => {
    expect(toPageMeta({ page: 1, limit: 20 }, 0).totalPages).toBe(1);
    expect(toPageMeta({ page: 1, limit: 20 }, 41).totalPages).toBe(3);
  });
});
