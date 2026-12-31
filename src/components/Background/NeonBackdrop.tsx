/** "Neon Arcade" wallpaper: stars, a slatted synthwave sun and an endless grid rolling towards you. */
export function NeonBackdrop({ dark }: { dark: boolean }) {
  return (
    <div className={`neon-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
      <div className="neon-stars absolute -inset-8" data-depth="1" />
      <div className="absolute inset-0" data-depth="0.7 0.3">
        <div className="neon-sun" />
      </div>
      {/* The floor only slides sideways, so the horizon stays put. */}
      <div className="absolute inset-0" data-depth="0.3 0">
        <div className="neon-floor" />
      </div>
      <div className="neon-haze absolute inset-0" data-depth="0.5 0.2" />
    </div>
  );
}
