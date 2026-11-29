import { Badge } from '@/components/ui/badge';
import { formatDateTime, formatStatus } from '@/lib/format';
import type { Order } from '@/types';


const statusTone = { pending: 'warning', processing: 'accent', delivered: 'success' } as const;

/** Presentational only: receives rows, knows nothing about fetching. */
export function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Danh sách đơn hàng</caption>
        <thead className="bg-muted text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-2 font-medium">Mã</th>
            <th scope="col" className="px-4 py-2 font-medium">Đơn hàng</th>
            <th scope="col" className="px-4 py-2 font-medium">Người nhận</th>
            <th scope="col" className="px-4 py-2 font-medium">Trạng thái</th>
            <th scope="col" className="px-4 py-2 font-medium">Tạo lúc</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.id} className="border-t border-border">
              <td className="px-4 py-3 font-medium tabular-nums">{order.id}</td>
              <td className="px-4 py-3">{order.name}</td>
              <td className="px-4 py-3">{order.recipient}</td>
              <td className="px-4 py-3"><Badge tone={statusTone[order.status]}>{formatStatus(order.status)}</Badge></td>
              <td className="px-4 py-3 tabular-nums text-muted-foreground">{formatDateTime(order.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
