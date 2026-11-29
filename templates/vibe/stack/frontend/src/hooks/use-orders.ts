import { useQuery } from '@tanstack/react-query';
import { ordersService } from '@/services/orders.service';

export const ordersKeys = {
  all: ['orders'] as const,
  list: (params: { page: number; limit: number }) => [...ordersKeys.all, 'list', params] as const,
};

export function useOrders(params: { page: number; limit: number }) {
  return useQuery({
    queryKey: ordersKeys.list(params),
    queryFn: () => ordersService.list(params),
    placeholderData: previous => previous,
  });
}
