import type { OrderStatus } from '@/types';


const statusLabels: Record<OrderStatus, string> = {
  pending: 'Chờ xử lý',
  processing: 'Đang xử lý',
  delivered: 'Đã giao',
};

export function formatDateTime(iso: string, locale = 'vi-VN'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
}

export function formatStatus(status: OrderStatus): string {
  return statusLabels[status] ?? status;
}
