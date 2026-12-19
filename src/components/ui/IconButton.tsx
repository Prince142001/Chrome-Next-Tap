import { forwardRef, type ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean };

/** Round icon-only header button with an accessible label + tooltip. */
export const IconButton = forwardRef<HTMLButtonElement, Props>(function IconButton(
  { label, active, className = '', children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-10 place-items-center rounded-full text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white ${
        active ? 'bg-slate-900/5 text-slate-900 dark:bg-white/10 dark:text-white' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
});
