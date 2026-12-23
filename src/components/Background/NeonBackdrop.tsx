/** "Neon" wallpaper: glowing horizon with a perspective grid floor rolling towards you. */
export function NeonBackdrop({ dark }: { dark: boolean }) {
  return (
    <div className={`neon-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
      <div className="neon-stars absolute inset-0" />
      <div className="neon-sun" />
      <div className="neon-floor" />
      <div className="neon-haze absolute inset-0" />
    </div>
  );
}
