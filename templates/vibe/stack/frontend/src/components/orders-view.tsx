'use client';

import { useState } from 'react';
import { OrdersCreateDialog } from '@/components/orders-create-dialog';
import { OrdersList } from '@/components/orders-list';
import { Button } from '@/components/ui/button';

export function OrdersView() {
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <section className="grid gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Đơn hàng</h1>
        <Button onClick={() => { setMessage(''); setCreating(true); }}>Tạo đơn</Button>
      </header>
      {message && <p role="status" className="rounded-md bg-success-soft px-4 py-2 text-sm text-success">{message}</p>}
      <div className="rounded-lg border border-border bg-card">
        <OrdersList />
      </div>
      <OrdersCreateDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={order => { setCreating(false); setMessage(`Đã tạo ${order.name}.`); }}
      />
    </section>
  );
}
