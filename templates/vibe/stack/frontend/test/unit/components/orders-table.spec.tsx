import { render, screen } from '@testing-library/react';
import { OrdersTable } from '@/components/orders-table';

const orders = [
  { id: 1, name: 'Đơn hàng 1', recipient: 'Minh An', status: 'pending', createdAt: '2026-11-27T00:00:00.000Z', updatedAt: '2026-11-27T00:00:00.000Z' },
  { id: 2, name: 'Đơn hàng 2', recipient: 'Hồng Vân', status: 'delivered', createdAt: '2026-11-27T01:00:00.000Z', updatedAt: '2026-11-27T01:00:00.000Z' },
] as const;

describe('OrdersTable', () => {
  it('renders one row per order with a status label', () => {
    render(<OrdersTable orders={[...orders]} />);
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getByText('Đơn hàng 2')).toBeInTheDocument();
    expect(screen.getByText('Chờ xử lý')).toBeInTheDocument();
    expect(screen.getByText('Đã giao')).toBeInTheDocument();
  });

  it('has column headers for accessibility', () => {
    render(<OrdersTable orders={[...orders]} />);
    expect(screen.getByRole('columnheader', { name: 'Người nhận' })).toBeInTheDocument();
  });
});
