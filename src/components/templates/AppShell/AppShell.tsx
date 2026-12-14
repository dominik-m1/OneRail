import {
  Boxes,
  CircleHelp,
  LayoutGrid,
  LogOut,
  PanelLeftClose,
} from 'lucide-react';
import { Link, Outlet, useLocation, useNavigation } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { useAuth } from '@/features/auth';
import { catalogUrl } from '@/features/products';

export function AppShell() {
  const { session, logout } = useAuth();
  const location = useLocation();
  const navigation = useNavigation();
  const productsUrl = catalogUrl(location.search);
  return (
    <div className="min-h-svh bg-canvas">
      <a
        href="#main-content"
        className="sr-only fixed top-3 left-3 z-50 rounded-lg bg-white p-3 text-ink focus:not-sr-only"
      >
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col bg-brand-dark text-white lg:flex">
        <Link
          to={productsUrl}
          aria-label="OneRail home"
          className="flex h-24 items-center gap-3 px-7 text-2xl font-bold tracking-tight"
        >
          <Boxes aria-hidden="true" className="h-8 w-8 text-accent" />
          OneRail<span className="text-accent">.</span>
        </Link>
        <div className="px-4 pt-8">
          <p className="px-4 text-[10px] font-semibold tracking-[0.18em] text-white/50 uppercase">
            Workspace
          </p>
          <nav aria-label="Main navigation" className="mt-4">
            <Link
              to={productsUrl}
              aria-current="page"
              className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium"
            >
              <LayoutGrid aria-hidden="true" className="h-5 w-5 text-accent" />
              Products
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />
            </Link>
          </nav>
        </div>
        <div className="mt-auto p-5">
          <div className="rounded-xl border border-white/15 bg-white/5 p-4">
            <CircleHelp
              aria-hidden="true"
              className="mb-3 h-5 w-5 text-accent"
            />
            <p className="text-sm font-medium">Your session workspace</p>
            <p className="mt-2 text-xs leading-relaxed text-white/60">
              Changes stay with you while you work. Refreshing the page resets
              the demo catalog.
            </p>
          </div>
          <p className="mt-6 px-2 text-xs text-white/40">
            OneRail · Product management
          </p>
        </div>
      </aside>
      <div className="lg:pl-60">
        <header className="flex min-h-20 items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3 text-sm">
            <Boxes
              aria-hidden="true"
              className="h-6 w-6 text-brand lg:hidden"
            />
            <PanelLeftClose
              aria-hidden="true"
              className="hidden h-4 w-4 text-muted lg:block"
            />
            <span className="text-muted">Workspace</span>
            <span className="text-line">/</span>
            <Link to={productsUrl} className="font-medium text-ink">
              Products
            </Link>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden text-sm font-medium sm:block">
              {session?.firstName} {session?.lastName}
            </span>
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand"
            >
              {session?.firstName.charAt(0)}
              {session?.lastName.charAt(0)}
            </span>
            <Button
              variant="ghost"
              aria-label="Log out"
              className="w-11 px-0"
              onClick={() => logout()}
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <main
          id="main-content"
          tabIndex={-1}
          aria-busy={navigation.state === 'loading'}
          className="mx-auto max-w-7xl px-4 py-8 outline-none sm:px-8 sm:py-10 lg:px-10"
        >
          <Outlet key={location.pathname} />
        </main>
        <footer className="mx-auto max-w-7xl px-4 pb-8 text-xs text-muted sm:px-8 lg:px-10">
          Demo environment · Changes reset on page refresh.
        </footer>
      </div>
    </div>
  );
}
