export const AsyncStateKind = {
  Loading: 'loading',
  Error: 'error',
  Empty: 'empty',
} as const;

export type AsyncStateKind =
  (typeof AsyncStateKind)[keyof typeof AsyncStateKind];
