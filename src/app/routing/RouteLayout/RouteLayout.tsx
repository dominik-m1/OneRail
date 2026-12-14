import { Outlet, ScrollRestoration } from 'react-router-dom';

export function RouteLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
