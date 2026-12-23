import { Favicon } from './Favicon';

/** Custom uploaded icon if present, otherwise the site's favicon. */
export function SiteIcon({ url, icon, size, className = '' }: { url: string; icon?: string; size: number; className?: string }) {
  if (icon)
    return <img src={icon} alt="" width={size} height={size} draggable={false} className={`rounded object-contain ${className}`} />;
  return <Favicon url={url} size={size} className={className} />;
}
