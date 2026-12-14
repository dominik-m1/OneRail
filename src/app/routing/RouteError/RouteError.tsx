import { Button } from '@/components/atoms/Button';

export function RouteError() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">We couldn’t open this page.</h1>
      <p className="text-sm text-muted">
        Please reload the application and try again.
      </p>
      <Button onClick={() => window.location.reload()}>
        Reload application
      </Button>
    </main>
  );
}
