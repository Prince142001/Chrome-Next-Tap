import { useRef, useState } from 'react';
import { ImageUp, RotateCcw } from 'lucide-react';
import { Favicon } from './Favicon';
import { isImageFile, prepareIcon } from '@/lib/image';

interface Props {
  url: string;
  icon?: string;
  onChange: (icon: string | undefined) => void;
}

/** Shows the current icon with "Upload" and "Use site icon" actions. */
export function IconPicker({ url, icon, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="glass grid size-12 shrink-0 place-items-center rounded-xl">
        {icon ? <img src={icon} alt="" className="size-7 rounded object-contain" /> : url ? <Favicon url={url} size={28} /> : null}
      </span>
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition hover:bg-slate-900/5 dark:hover:bg-white/10"
        >
          <ImageUp size={14} /> Upload icon
        </button>
        {icon && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition hover:bg-slate-900/5 dark:hover:bg-white/10"
          >
            <RotateCcw size={14} /> Use site icon
          </button>
        )}
        {error && <span className="w-full px-2.5 text-xs text-red-500">{error}</span>}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          if (!isImageFile(file)) return setError('Please choose an image file.');
          try {
            setError('');
            onChange(await prepareIcon(file));
          } catch {
            setError('Could not read that image.');
          }
        }}
      />
    </div>
  );
}
