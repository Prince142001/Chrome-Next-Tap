import { Favicon } from './Favicon';

/** Custom uploaded icon if present, otherwise the site's favicon. */
export function SiteIcon({ url, icon, size }: { url: string; icon?: string; size: number }) {
  if (icon) return <img src={icon} alt="" width={size} height={size} draggable={false} className="rounded object-contain" />;
  return <Favicon url={url} size={size} />;
}
