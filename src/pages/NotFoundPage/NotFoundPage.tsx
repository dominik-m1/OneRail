import { ArrowLeft, Boxes } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonClass } from '@/components/atoms/Button';

export function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-5 bg-canvas px-6 text-center">
      <Boxes aria-hidden="true" className="h-10 w-10 text-brand" />
      <p className="text-sm font-semibold tracking-widest text-brand">
        404 · PAGE NOT FOUND
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">
        A little off track.
      </h1>
      <p className="max-w-sm text-sm text-muted">
        We couldn’t find this page. Head back to your catalog to pick up where
        you left off.
      </p>
      <Link to="/" className={buttonClass('primary', 'mt-2')}>
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to catalog
      </Link>
    </main>
  );
}
