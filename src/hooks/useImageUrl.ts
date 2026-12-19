import { useEffect, useState } from 'react';
import { getImage } from '@/lib/imageDb';

/** Object URL for an image stored in IndexedDB (revoked on change/unmount). */
export function useImageUrl(id: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!id) return setUrl(null);
    let objectUrl: string | null = null;
    let cancelled = false;
    getImage(id)
      .then((blob) => {
        if (cancelled || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => setUrl(null));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);
  return url;
}
