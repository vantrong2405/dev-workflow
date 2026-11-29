import { formatDateTime, formatStatus } from '@/lib/format';

describe('formatDateTime', () => {
  it('formats an ISO date with the year', () => {
    expect(formatDateTime('2026-11-27T10:30:00.000Z')).toContain('2026');
  });

  it('returns an empty string for an invalid date', () => {
    expect(formatDateTime('not-a-date')).toBe('');
  });
});

describe('formatStatus', () => {
  it('labels every order status in Vietnamese', () => {
    expect(formatStatus('pending')).toBe('Chờ xử lý');
    expect(formatStatus('processing')).toBe('Đang xử lý');
    expect(formatStatus('delivered')).toBe('Đã giao');
  });
});
