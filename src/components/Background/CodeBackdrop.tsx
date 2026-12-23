import { Fragment, memo } from 'react';

/** Original snippet shown faintly behind the page, like an editor left open. */
const SOURCE = `import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Focus session state, shared across every open tab.
interface Session {
  id: string;
  label: string;
  startedAt: number;
  minutes: number;
}

export const useFocus = create<FocusState>()(
  persist(
    (set, get) => ({
      sessions: [] as Session[],
      streak: 0,
      start: (label: string, minutes = 25) => {
        const session = { id: crypto.randomUUID(), label, startedAt: Date.now(), minutes };
        set((s) => ({ sessions: [...s.sessions, session] }));
        return session.id;
      },
      complete: (id: string) => {
        const done = get().sessions.find((s) => s.id === id);
        if (!done) return false;
        set((s) => ({ streak: s.streak + 1 }));
        return true;
      },
    }),
    { name: 'focus', version: 2 },
  ),
);

/** Minutes focused today, rounded down. */
export function focusedToday(sessions: Session[], now = new Date()): number {
  const midnight = new Date(now).setHours(0, 0, 0, 0);
  return sessions
    .filter((s) => s.startedAt >= midnight)
    .reduce((total, s) => total + s.minutes, 0);
}

async function syncWeather(lat: number, lon: number) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lon));
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`weather: \${res.status}\`);
  return (await res.json()) as Forecast;
}

export default function App() {
  const greeting = useGreeting();
  const shortcuts = useShortcuts((s) => s.pinned);
  return (
    <Shell>
      <Clock format="24h" />
      <Search engine="duckduckgo" />
      <Grid items={shortcuts} columns={6} />
    </Shell>
  );
}`;

const KEYWORDS = new Set(
  'import from export const let function return if async await new interface type as default throw true false'.split(' '),
);

type Kind = 'kw' | 'str' | 'com' | 'num' | 'type' | 'fn' | 'plain';

const TOKEN = /(\/\/.*|\/\*\*.*?\*\/)|('[^']*'|`[^`]*`)|(\b\d+\b)|(\b[A-Za-z_]\w*\b)|(\s+|.)/g;

function tokenize(line: string): [Kind, string][] {
  const out: [Kind, string][] = [];
  for (const m of line.matchAll(TOKEN)) {
    const [text, com, str, num, word] = m;
    if (com) out.push(['com', text]);
    else if (str) out.push(['str', text]);
    else if (num) out.push(['num', text]);
    else if (word) {
      const next = line[m.index! + text.length];
      out.push([KEYWORDS.has(word) ? 'kw' : /^[A-Z]/.test(word) ? 'type' : next === '(' ? 'fn' : 'plain', text]);
    } else out.push(['plain', text]);
  }
  return out;
}

const LINES = SOURCE.split('\n').map(tokenize);

/** One full copy of the file; rendered twice so the scroll loops seamlessly. */
const CodeBlock = memo(function CodeBlock() {
  return (
    <div className="code-block">
      {LINES.map((tokens, i) => (
        <div key={i} className="flex">
          <span className="code-ln">{i + 1}</span>
          <span className="whitespace-pre">
            {tokens.map(([kind, text], j) =>
              kind === 'plain' ? <Fragment key={j}>{text}</Fragment> : <span key={j} className={`tok-${kind}`}>{text}</span>,
            )}
          </span>
        </div>
      ))}
    </div>
  );
});

/** "Code" wallpaper: editor grid, soft accent glow and slowly scrolling source in the background. */
export function CodeBackdrop({ dark, terminal = false }: { dark: boolean; terminal?: boolean }) {
  return (
    <div className={`code-backdrop absolute inset-0 ${dark ? 'is-dark' : 'is-light'} ${terminal ? 'is-terminal' : ''}`}>
      <div className="code-grid absolute inset-0" />
      <div className="code-glow absolute inset-0" />
      <div className="code-source">
        <div className="code-scroll">
          <CodeBlock />
          <CodeBlock />
        </div>
      </div>
      {terminal && <div className="code-scanlines absolute inset-0" />}
      <div className="code-vignette absolute inset-0" />
    </div>
  );
}
