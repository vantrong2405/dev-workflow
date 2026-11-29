'use client';

import { Dialog } from '@/components/ui/dialog';
import { OrdersForm } from '@/components/orders-form';
import type { Order } from '@/types';


export function OrdersCreateDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (order: Order) => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Tạo đơn hàng">
      {/* unmounted while closed, so the form always opens empty */}
      {open && <OrdersForm onCreated={onCreated} onCancel={onClose} />}
    </Dialog>
  );
}
