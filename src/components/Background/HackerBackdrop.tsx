import { memo, useEffect, useState } from 'react';
import { useSettings } from '@/store/settings';

/** Harmless, made-up session log that "types" itself into the corner of the screen. */
const LOG = [
  '[  OK  ] Mounted /dev/nvme0n1p2 on /',
  '[  OK  ] Started secure shell daemon',
  '$ ssh -i ~/.ssh/id_ed25519 ops@relay-07',
  'handshake: ed25519 ✓  cipher: chacha20-poly1305',
  '$ scan --range 10.0.4.0/24 --quiet',
  '  10.0.4.12   22/tcp  open   ssh',
  '  10.0.4.31  443/tcp  open   https',
  '  10.0.4.77 5432/tcp  filtered',
  'scan complete: 3 hosts up (2.41s)',
  '$ gpg --decrypt payload.tar.gpg',
  'decrypting ████████████████ 100%',
  '$ sha256sum payload.tar',
  '9f2c4e…a71b  payload.tar  ✓ verified',
  '$ tail -f /var/log/auth.log',
  'auth: key accepted for ops from 10.0.4.12',
  'firewall: rule 0x1F applied (drop inbound :23)',
  '$ uptime',
  ' 05:42:17 up 41 days, load: 0.12 0.08 0.05',
  '>>> ACCESS GRANTED',
  '$ clear',
];

/** Deterministic hex dump (no Math.random so it never shifts between renders). */
const HEX = Array.from({ length: 48 }, (_, row) => {
  let seed = (row + 1) * 2654435761;
  const bytes = Array.from({ length: 12 }, () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return (seed >>> 16) & 0xff;
  });
  const ascii = bytes.map((b) => (b >= 33 && b < 127 ? String.fromCharCode(b) : '.')).join('');
  return `0x${(0x7ffd3a00 + row * 12).toString(16)}  ${bytes.map((b) => b.toString(16).padStart(2, '0')).join(' ')}  ${ascii}`;
});

const HexBlock = memo(function HexBlock() {
  return (
    <div className="pb-6">
      {HEX.map((line, i) => (
        <div key={i} className="whitespace-pre">
          {line}
        </div>
      ))}
    </div>
  );
});

const SPEED = { off: 0, slow: 1700, normal: 950, fast: 450 } as const;

/** Prints one log line at a time, keeping the last few on screen. */
function useTypedLog(intervalMs: number) {
  const [count, setCount] = useState(intervalMs ? 1 : LOG.length);
  useEffect(() => {
    if (!intervalMs || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(LOG.length);
      return;
    }
    const id = setInterval(() => setCount((c) => c + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  // Lines 0..count of an endlessly repeating log; show the last 14.
  const start = Math.max(0, count - 14);
  return Array.from({ length: count - start }, (_, i) => ({ id: start + i, text: LOG[(start + i) % LOG.length] }));
}

/** "Hacker" wallpaper: CRT black with a live terminal log, scrolling memory dump and radar sweep. */
export function HackerBackdrop({ dark }: { dark: boolean }) {
  const speed = useSettings((s) => (s.appearance.animations ? SPEED[s.appearance.motion.background] : 0));
  const lines = useTypedLog(speed);

  return (
    <div className={`hacker-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
      <div className="hacker-glow absolute inset-0" data-depth="1" />
      <div className="absolute inset-0" data-depth="0.6">
        <div className="hacker-hex">
          <div className="hex-scroll">
            <HexBlock />
            <HexBlock />
          </div>
        </div>
      </div>
      <div className="absolute inset-0" data-depth="0.45">
        <div className="hacker-radar">
          <div className="radar-sweep" />
          <span className="radar-blip" style={{ top: '30%', left: '62%' }} />
          <span className="radar-blip" style={{ top: '64%', left: '28%', animationDelay: 'calc(1.6s * var(--drift, 1))' }} />
          <span className="radar-blip" style={{ top: '72%', left: '70%', animationDelay: 'calc(2.7s * var(--drift, 1))' }} />
        </div>
      </div>
      <div className="hacker-log" data-depth="0.25">
        {lines.map((l, i) => (
          <div key={l.id} className={`whitespace-pre ${i === lines.length - 1 ? 'log-new' : ''}`}>
            {l.text}
            {i === lines.length - 1 && <span className="caret-blink">█</span>}
          </div>
        ))}
      </div>
      <div className="code-scanlines absolute inset-0" />
      <div className="hacker-vignette absolute inset-0" />
    </div>
  );
}
