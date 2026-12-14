import type { RouteObject } from 'react-router-dom';
import { RouteError } from '@/app/routing/RouteError';
import { RouteLayout } from '@/app/routing/RouteLayout';
import { AsyncState, AsyncStateKind } from '@/components/molecules/AsyncState';
import { AppShell } from '@/components/templates/AppShell';
import { RequireAuth } from '@/features/auth';

export const routes: RouteObject[] = [
  {
    element: <RouteLayout />,
    errorElement: <RouteError />,
    hydrateFallbackElement: (
      <AsyncState
        kind={AsyncStateKind.Loading}
        title="Opening your workspace…"
      />
    ),
    children: [
      { path: '/login', lazy: () => import('@/pages/LoginPage') },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            children: [
              { index: true, lazy: () => import('@/pages/ProductsPage') },
              {
                path: 'products/new',
                lazy: () => import('@/pages/CreateProductPage'),
              },
              {
                path: 'products/:id/edit',
                lazy: () => import('@/pages/EditProductPage'),
              },
              {
                path: 'products/:id',
                lazy: () => import('@/pages/ProductDetailsPage'),
              },
            ],
          },
        ],
      },
      { path: '*', lazy: () => import('@/pages/NotFoundPage') },
    ],
  },
];
