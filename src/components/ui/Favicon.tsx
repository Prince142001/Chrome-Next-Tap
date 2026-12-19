import { useState } from 'react';
import { faviconUrl } from '@/lib/favicon';
import { hostnameOf } from '@/lib/url';

interface Props {
  url: string;
  size?: number;
  className?: string;
}

/** Site favicon with a letter-avatar fallback if it fails to load. */
export function Favicon({ url, size = 32, className = '' }: Props) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const letter = hostnameOf(url).charAt(0).toUpperCase() || '?';
    return (
      <span
        style={{ width: size, height: size, fontSize: size * 0.5 }}
        className={`grid place-items-center rounded-md bg-accent/15 font-semibold text-accent ${className}`}
      >
        {letter}
      </span>
    );
  }

  return (
    <img
      src={faviconUrl(url, size * 2)}
      width={size}
      height={size}
      alt=""
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
