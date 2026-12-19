import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';
import { isExtension } from '@/lib/chrome';
import { hasPermissions, requestPermissions } from '@/lib/permissions';

interface Props {
  permissions: string[];
  note: string;
  children: ReactNode;
}

/** Renders children only once the optional Chrome permissions are granted. */
export function PermissionGate({ permissions, note, children }: Props) {
  const [granted, setGranted] = useState<boolean | null>(null);
  const key = permissions.join(',');

  const check = useCallback(() => {
    hasPermissions(key.split(',')).then(setGranted);
  }, [key]);

  useEffect(() => {
    check();
    if (!isExtension) return;
    chrome.permissions.onAdded.addListener(check);
    chrome.permissions.onRemoved.addListener(check);
    return () => {
      chrome.permissions.onAdded.removeListener(check);
      chrome.permissions.onRemoved.removeListener(check);
    };
  }, [check]);

  if (granted === null) return null;
  if (granted) return <>{children}</>;

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-4 text-center">
      <ShieldCheck size={28} className="text-slate-400" />
      {isExtension ? (
        <>
          <p className="max-w-60 text-xs text-slate-500 dark:text-slate-400">{note}</p>
          <button
            type="button"
            onClick={() => requestPermissions(permissions).then(setGranted)}
            className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white transition hover:brightness-110"
          >
            Allow access
          </button>
        </>
      ) : (
        <p className="max-w-60 text-xs text-slate-500 dark:text-slate-400">Available when NexTab is installed as an extension.</p>
      )}
    </div>
  );
}
