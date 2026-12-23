export interface FontOption {
  id: string;
  name: string;
  stack: string;
}

export const FONTS: FontOption[] = [
  { id: 'inter', name: 'Inter', stack: "'Inter Variable', ui-sans-serif, system-ui, sans-serif" },
  { id: 'system', name: 'System', stack: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
  { id: 'poppins', name: 'Poppins', stack: "'Poppins', ui-sans-serif, system-ui, sans-serif" },
  { id: 'grotesk', name: 'Space Grotesk', stack: "'Space Grotesk Variable', ui-sans-serif, system-ui, sans-serif" },
  { id: 'serif', name: 'Serif', stack: "Georgia, Cambria, 'Times New Roman', serif" },
  { id: 'jetbrains', name: 'JetBrains Mono', stack: "'JetBrains Mono Variable', ui-monospace, Consolas, monospace" },
  { id: 'mono', name: 'Monospace', stack: "ui-monospace, 'Cascadia Code', Consolas, monospace" },
];

export const getFont = (id: string) => FONTS.find((f) => f.id === id) ?? FONTS[0];
