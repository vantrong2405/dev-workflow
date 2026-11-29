'use client';

import { useState, type FormEvent } from 'react';
import { ErrorState } from '@/components/common/error-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateOrder } from '@/hooks/use-create-order';
import { ApiError } from '@/lib/api-client';
import { createOrderSchema } from '@/schemas/orders.schema';
import type { Order } from '@/types';


export function OrdersForm({ onCreated, onCancel }: { onCreated: (order: Order) => void; onCancel: () => void }) {
  const [values, setValues] = useState({ recipient: '', note: '' });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const createOrder = useCreateOrder();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = createOrderSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(Object.fromEntries(parsed.error.issues.map(issue => [String(issue.path[0]), issue.message])));
      return;
    }
    setFieldErrors({});
    try {
      onCreated(await createOrder.mutateAsync(parsed.data));
    } catch (error) {
      // 422 from the backend: show its per-field messages under the matching input.
      if (error instanceof ApiError && error.errors.length) {
        setFieldErrors(Object.fromEntries(error.errors.map(item => [item.field, item.message])));
      }
    }
  }

  const apiFieldError = createOrder.error instanceof ApiError && createOrder.error.errors.length > 0;

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="recipient">Người nhận</Label>
        <Input
          id="recipient"
          value={values.recipient}
          onChange={event => setValues(current => ({ ...current, recipient: event.target.value }))}
          aria-invalid={Boolean(fieldErrors.recipient)}
          aria-describedby={fieldErrors.recipient ? 'recipient-error' : undefined}
        />
        {fieldErrors.recipient && <p id="recipient-error" className="text-sm text-destructive">{fieldErrors.recipient}</p>}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="note">Ghi chú</Label>
        <Input id="note" value={values.note} onChange={event => setValues(current => ({ ...current, note: event.target.value }))} />
      </div>
      {createOrder.isError && !apiFieldError && <ErrorState error={createOrder.error} />}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>Hủy</Button>
        <Button type="submit" disabled={createOrder.isPending}>{createOrder.isPending ? 'Đang tạo…' : 'Tạo đơn'}</Button>
      </div>
    </form>
  );
}
