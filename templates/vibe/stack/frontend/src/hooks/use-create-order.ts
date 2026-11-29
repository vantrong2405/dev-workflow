import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersKeys } from '@/hooks/use-orders';
import { ordersService } from '@/services/orders.service';

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ordersService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ordersKeys.all }),
  });
}
