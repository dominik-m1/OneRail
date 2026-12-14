import { useCallback, useEffect, useState } from 'react';
import { FILTER_DEBOUNCE_MS } from '@/config/config';

const identity = (value: string) => value;

// Keep editing text intact while a URL update is pending. Undefined skips invalid drafts.
export function useDebouncedInput(
  value: string,
  onCommit: (value: string) => void,
  normalize: (draft: string) => string | undefined = identity,
) {
  const [state, setState] = useState({
    external: value,
    draft: value,
    invalid: false,
  });
  if (state.external !== value) {
    setState({ external: value, draft: value, invalid: false });
  }
  const next = state.invalid ? undefined : normalize(state.draft);
  useEffect(() => {
    if (next === undefined || next === value) {
      return;
    }
    const timer = setTimeout(() => onCommit(next), FILTER_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [next, value, onCommit]);
  const setDraft = useCallback(
    (draft: string, { invalid = false }: { invalid?: boolean } = {}) =>
      setState({ external: value, draft, invalid }),
    [value],
  );
  return [state.draft, setDraft, next === undefined] as const;
}
