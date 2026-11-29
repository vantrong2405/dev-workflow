export interface PageParams {
  page: number;
  limit: number;
}

export interface PageMeta extends PageParams {
  total: number;
  totalPages: number;
}

export function toSkipTake({ page, limit }: PageParams) {
  return { skip: (page - 1) * limit, take: limit };
}

export function toPageMeta({ page, limit }: PageParams, total: number): PageMeta {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}
