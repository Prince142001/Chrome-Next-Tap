/** "Studio" wallpaper: a design-tool canvas with rulers, floating shapes, a live selection and a collaborator cursor. */
export function StudioBackdrop({ dark }: { dark: boolean }) {
  return (
    <div className={`studio-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
      <div className="studio-dots absolute -inset-8" data-depth="0.9" />

      {/* Floating shapes */}
      <div className="absolute inset-0" data-depth="0.55">
        <div className="studio-shape shape-circle" />
        <div className="studio-shape shape-pill" />
        <div className="studio-shape shape-tri" />
        <div className="studio-shape shape-blob" />
        <div className="studio-shape shape-ring" />
      </div>

      {/* Selected frame with resize handles and a size label */}
      <div className="absolute inset-0" data-depth="0.4">
        <div className="studio-selection">
          <div className="studio-shape-inner" />
          <span className="sel-label">Frame 1 · 280 × 200</span>
          <i className="sel-handle -top-1 -left-1" />
          <i className="sel-handle -top-1 -right-1" />
          <i className="sel-handle -bottom-1 -left-1" />
          <i className="sel-handle -right-1 -bottom-1" />
        </div>
      </div>

      {/* Collaborator cursor drifting across the canvas */}
      <div className="absolute inset-0" data-depth="0.25">
        <div className="studio-cursor">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
            <path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill="#a855f7" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <span>Maya</span>
        </div>
      </div>

      {/* Rulers (the app's chrome — they stay put) */}
      <div className="studio-ruler-x" />
      <div className="studio-ruler-y" />
      <div className="studio-vignette absolute inset-0" />
    </div>
  );
}
