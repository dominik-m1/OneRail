import { Search } from 'lucide-react';
import { Input } from '@/components/atoms/Input';
import { useDebouncedInput } from '@/hooks/useDebouncedInput/useDebouncedInput';

type Props = {
  value: string;
  onCommit: (title: string) => void;
};
export function SearchField({ value, onCommit }: Props) {
  const [draft, setDraft] = useDebouncedInput(value, onCommit, (text) =>
    text.trim(),
  );
  return (
    <div className="space-y-2 md:col-span-2 xl:col-span-1">
      <label htmlFor="title-search" className="block text-sm font-semibold">
        Search title
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-muted"
        />
        <Input
          id="title-search"
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Search products…"
          className="pl-10"
        />
      </div>
    </div>
  );
}
