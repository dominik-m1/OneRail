import { ImageOff } from 'lucide-react';
import { useState } from 'react';

type Props = {
  src?: string;
  className?: string;
  alt?: string;
};

export function ProductImage({ src, className = '', alt = '' }: Props) {
  const [failedSource, setFailedSource] = useState<string>();
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-canvas ${className}`}
    >
      {src && src !== failedSource ? (
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-contain p-1"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedSource(src)}
        />
      ) : (
        <ImageOff className="h-5 w-5 text-muted" aria-hidden="true" />
      )}
    </div>
  );
}
