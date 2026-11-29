import { ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';

/** Shows the backend's problem title and detail; retry is optional. */
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const title = error instanceof ApiError ? error.title : 'Có lỗi xảy ra';
  const detail = error instanceof ApiError ? error.detail : undefined;
  return (
    <div role="alert" className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <p className="font-medium text-destructive">{title}</p>
      {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Thử lại</Button>}
    </div>
  );
}
