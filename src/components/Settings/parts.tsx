import { useState, type ReactNode } from 'react';

export function Group({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      {(title || description) && (
        <div>
          {title && <h3 className="text-sm font-semibold">{title}</h3>}
          {description && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>}
        </div>
      )}
      <div className="space-y-2 rounded-xl bg-slate-900/[0.03] p-4 dark:bg-white/[0.03]">{children}</div>
    </section>
  );
}

/** Two-click destructive button: first click asks, second click does it. */
export function ConfirmButton({ label, confirmLabel, onConfirm }: { label: string; confirmLabel: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  return (
    <button
      type="button"
      onBlur={() => setArmed(false)}
      onClick={() => {
        if (!armed) return setArmed(true);
        setArmed(false);
        onConfirm();
      }}
      className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
        armed ? 'bg-red-600 text-white' : 'text-red-600 hover:bg-red-500/10 dark:text-red-400'
      }`}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="size-9 cursor-pointer rounded-lg border border-slate-900/10 bg-transparent p-0.5 dark:border-white/10"
      />
      <span>{label}</span>
      <span className="font-mono text-xs text-slate-500 uppercase">{value}</span>
    </label>
  );
}
