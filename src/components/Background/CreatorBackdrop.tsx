import { useEffect, useState } from 'react';

const pad = (n: number) => String(n).padStart(2, '0');

/** Recording timer counting up from when the tab opened. */
function useRecTime() {
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(start);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.floor((now - start) / 1000);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

const BARS = 14;

/** "Creator" wallpaper: a camera viewfinder — REC timer, frame brackets, thirds grid, audio meters and bokeh lights. */
export function CreatorBackdrop({ dark }: { dark: boolean }) {
  const rec = useRecTime();

  return (
    <div className={`creator-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
      {/* Out-of-focus studio lights. They move with the mouse behind the fixed viewfinder, like panning the camera. */}
      <div className="absolute inset-0" data-depth="1">
        <span className="bokeh" style={{ left: '8%', top: '18%', width: '22vmax', background: '#ef4444', animationDuration: 'calc(26s * var(--drift, 1))' }} />
        <span className="bokeh" style={{ left: '70%', top: '6%', width: '18vmax', background: '#f97316', animationDuration: 'calc(32s * var(--drift, 1))' }} />
        <span className="bokeh" style={{ left: '78%', top: '62%', width: '26vmax', background: '#db2777', animationDuration: 'calc(38s * var(--drift, 1))' }} />
        <span className="bokeh" style={{ left: '22%', top: '70%', width: '14vmax', background: '#f59e0b', animationDuration: 'calc(30s * var(--drift, 1))' }} />
      </div>

      <div className="creator-thirds absolute inset-0" />
      <div className="creator-vignette absolute inset-0" />

      {/* Viewfinder frame */}
      <div className="vf-frame">
        <i className="vf-corner top-0 left-0 border-t-2 border-l-2" />
        <i className="vf-corner top-0 right-0 border-t-2 border-r-2" />
        <i className="vf-corner bottom-0 left-0 border-b-2 border-l-2" />
        <i className="vf-corner right-0 bottom-0 border-r-2 border-b-2" />
        <div className="vf-cross" />

        <div className="vf-rec">
          <span className="rec-dot" /> REC <span className="tabular-nums">{rec}</span>
        </div>
        <div className="vf-specs">4K · 60 FPS · ISO 400</div>

        <div className="vf-meters" aria-hidden>
          {[0, 1].map((ch) => (
            <div key={ch} className="vf-meter">
              {Array.from({ length: BARS }, (_, i) => (
                <span key={i} style={{ animationDelay: `${(i * 0.13 + ch * 0.37) % 1.2}s` }} className={i < 3 ? 'is-peak' : ''} />
              ))}
            </div>
          ))}
        </div>
        <div className="vf-battery">
          <span />
        </div>
      </div>

    </div>
  );
}
