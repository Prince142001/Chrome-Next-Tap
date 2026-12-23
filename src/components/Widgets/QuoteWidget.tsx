import { useState } from 'react';
import { Quote, Shuffle } from 'lucide-react';
import { QUOTES } from '@/data/quotes';
import { dayNumber } from '@/lib/time';
import { WidgetCard, widgetIconButton } from './WidgetCard';

export function QuoteWidget() {
  const [offset, setOffset] = useState(0);
  const [text, author] = QUOTES[(dayNumber() + offset) % QUOTES.length];

  return (
    <WidgetCard
      title="Daily inspiration"
      file="quote.txt"
      icon={Quote}
      actions={
        <button type="button" className={widgetIconButton} onClick={() => setOffset((o) => o + 1)} aria-label="Another quote" title="Another quote">
          <Shuffle size={14} />
        </button>
      }
    >
      <figure className="flex flex-1 flex-col justify-center py-2">
        <blockquote className="text-lg leading-snug font-medium text-balance">“{text}”</blockquote>
        <figcaption className="mt-3 text-xs text-slate-500 dark:text-slate-400">— {author}</figcaption>
      </figure>
    </WidgetCard>
  );
}
