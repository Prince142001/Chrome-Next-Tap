import { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { ghostButton, primaryButton } from '@/components/ui/field';
import { motionAllowed } from '@/lib/motion';
import { activeProfile, useProfiles } from '@/store/profiles';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';
import { DoneStep, LayoutStep, NameStep, ThemeStep } from './WelcomeSteps';

/**
 * hero: a big hello over the blurred page.
 * setup: the page shrinks into a framed live preview beside the panel of steps.
 * closing: the page grows back to full size and the welcome screen goes away.
 */
type Phase = 'hero' | 'setup' | 'closing';
const STEPS = [NameStep, ThemeStep, LayoutStep, DoneStep];
const SETUP_STEPS = STEPS.length - 1;
/** How long the page takes to shrink into the preview or grow back (matches the CSS). */
const ZOOM_MS = 900;

/** Shows on a fresh install (and for a new, empty profile) until finished or skipped, or when reopened from Settings. */
export function Welcome() {
  const onboarded = useSettings((s) => s.onboarded);
  const reopened = useUI((s) => s.welcomeOpen);
  return !onboarded || reopened ? <WelcomeFlow /> : null;
}

/**
 * Works out where the live preview goes: the whole page scaled down into the space beside the panel
 * (or above it in a narrow window), written as CSS variables the stylesheet uses.
 */
function usePreviewFrame() {
  useLayoutEffect(() => {
    const root = document.documentElement.style;
    const place = () => {
      const w = innerWidth;
      const h = innerHeight;
      const edge = 20;
      let x: number;
      let y: number;
      let s: number;
      if (w < 860) {
        // Panel along the bottom, preview in the space above it.
        const room = h * 0.42 - edge * 2;
        s = Math.min((w - edge * 2) / w, room / h);
        x = (w - w * s) / 2;
        y = edge + 18;
      } else {
        const panel = Math.round(Math.min(460, Math.max(360, w * 0.32)));
        const left = edge + panel + 40;
        const roomW = w - left - edge * 1.5;
        const roomH = h - edge * 2 - 28; // 28px for the "Live preview" label above it
        s = Math.min(roomW / w, roomH / h);
        x = left + (roomW - w * s) / 2;
        y = (h - h * s) / 2 + 14;
        root.setProperty('--wp-panel', `${panel}px`);
      }
      root.setProperty('--wp-x', `${x}px`);
      root.setProperty('--wp-y', `${y}px`);
      root.setProperty('--wp-s', s.toFixed(4));
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, []);
}

function WelcomeFlow() {
  const [phase, setPhase] = useState<Phase>('hero');
  const [step, setStep] = useState(0);
  const [back, setBack] = useState(false);
  const profiles = useProfiles((s) => s.profiles);
  const profile = useProfiles(activeProfile);
  usePreviewFrame();

  // The page behind can't scroll, be clicked or take focus while this is open.
  useEffect(() => {
    const app = document.querySelector<HTMLElement>('.app-root');
    window.scrollTo(0, 0);
    if (app) app.inert = true;
    return () => {
      delete document.documentElement.dataset.welcome;
      if (app) app.inert = false;
    };
  }, []);
  useLayoutEffect(() => {
    document.documentElement.dataset.welcome = phase;
  }, [phase]);

  const finish = () => {
    if (phase === 'closing') return;
    const wait = !motionAllowed() ? 0 : phase === 'hero' ? 450 : ZOOM_MS;
    setPhase('closing');
    window.setTimeout(() => {
      useSettings.getState().update({ onboarded: true });
      useUI.getState().closeWelcome();
    }, wait);
  };
  const go = (to: number) => {
    if (to < 0) return setPhase('hero');
    setBack(to < step);
    setStep(Math.min(to, STEPS.length - 1));
  };

  const Step = STEPS[step];
  const done = step === STEPS.length - 1;
  const title = profiles.length > 1 ? `Let’s set up ${profile.name}` : 'Welcome to NexTab';

  return createPortal(
    <>
      <div className="wl-backdrop" aria-hidden />
      <div className="wl-preview-label" aria-hidden>
        Live preview
      </div>

      <div
        className={`wl-hero dark ${phase === 'hero' ? '' : 'is-hidden'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wl-hero-title"
        data-modal
      >
        {phase === 'hero' && (
          <div className="flex max-w-xl flex-col items-center">
            <div className="wl-logo">
              <Logo size={88} />
            </div>
            <h1 id="wl-hero-title" className="wl-rise mt-8 text-4xl font-semibold tracking-tight sm:text-5xl" style={{ '--d': 1 } as React.CSSProperties}>
              {title}
            </h1>
            <p className="wl-rise mt-4 text-base text-slate-300 sm:text-lg" style={{ '--d': 2 } as React.CSSProperties}>
              A calm, personal start page. Choose your name, a look and a layout — it takes about half a minute.
            </p>
            <div className="wl-rise mt-9 flex flex-col items-center gap-3" style={{ '--d': 3 } as React.CSSProperties}>
              <button type="button" autoFocus onClick={() => setPhase('setup')} className={`${primaryButton} flex items-center gap-2 !px-6 !py-3 !text-base`}>
                Let’s go <ArrowRight size={18} />
              </button>
              <button type="button" onClick={finish} className="text-sm text-slate-400 transition hover:text-white">
                Skip — I’ll explore on my own
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        className={`wl-panel dark ${phase === 'setup' ? '' : 'is-hidden'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wl-title"
        data-modal
      >
        <div className="flex items-center gap-4">
          <div className="wl-progress flex-1" aria-hidden>
            {Array.from({ length: SETUP_STEPS }, (_, i) => (
              <span key={i} className={i < step || done ? 'is-done' : i === step ? 'is-current' : undefined} />
            ))}
          </div>
          {!done && (
            <button type="button" onClick={finish} className="text-xs font-medium text-slate-400 transition hover:text-white">
              Skip
            </button>
          )}
        </div>
        {phase !== 'hero' && (
          <>
            <div key={step} className={`wl-step min-h-0 flex-1 overflow-y-auto ${back ? 'is-back' : ''}`}>
              <Step label={done ? 'All done' : `Step ${step + 1} of ${SETUP_STEPS}`} onNext={() => go(step + 1)} />
            </div>
            <div className="flex items-center justify-between gap-3 pt-4">
              <button type="button" onClick={() => go(step - 1)} className={`${ghostButton} flex items-center gap-1.5`}>
                <ArrowLeft size={16} /> Back
              </button>
              <button type="button" onClick={done ? finish : () => go(step + 1)} className={`${primaryButton} flex items-center gap-2 !px-5 !py-2.5`}>
                {done ? 'Open my new tab' : 'Continue'} <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>
    </>,
    document.body,
  );
}
