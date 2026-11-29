'use client';

import { useState } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { OrdersTable } from '@/components/orders-table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useOrders } from '@/hooks/use-orders';

const PAGE_SIZE = 10;

/** Loading, error, empty and data states for the orders table, plus paging. */
export function OrdersList() {
  const [page, setPage] = useState(1);
  const { data, error, isPending, isError, refetch } = useOrders({ page, limit: PAGE_SIZE });

  if (isPending) {
    return (
      <div role="status" aria-label="Đang tải" className="grid gap-2 p-4">
        {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-10" />)}
      </div>
    );
  }
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (data.data.length === 0) return <EmptyState title="Chưa có đơn hàng" description="Bấm “Tạo đơn” để thêm đơn đầu tiên." />;

  const { totalPages } = data.meta;
  return (
    <>
      <OrdersTable orders={data.data} />
      <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm text-muted-foreground">
        <span>Trang {data.meta.page}/{totalPages} · {data.meta.total} đơn</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Trước</Button>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Sau</Button>
        </div>
      </div>
    </>
  );
}
