import Image from "next/image";
import { serviceStyle } from "@/lib/services";

type Props = { slug: string; name: string; logoPath?: string | null; size?: number; className?: string; /** Name is already visible next to the tile. */ decorative?: boolean };

/** Square service tile: sample logo file when we have one, otherwise a brand-coloured wordmark. */
export function ServiceLogo({ slug, name, logoPath, size = 32, className = "", decorative = false }: Props) {
  const style = serviceStyle(slug);
  // An empty name means the caller shows the name as text next to the tile.
  const hidden = decorative || !name;
  const radius = Math.round(size * 0.24);
  if (logoPath) {
    return (
      <Image
        src={logoPath}
        alt={hidden ? "" : name}
        width={size}
        height={size}
        className={`shrink-0 object-cover ${className}`}
        style={{ borderRadius: radius, width: size, height: size }}
      />
    );
  }
  return (
    <span
      {...(hidden ? { "aria-hidden": true } : { role: "img", "aria-label": name })}
      className={`inline-flex shrink-0 items-center justify-center font-extrabold tracking-tight ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: style.bg,
        color: style.fg,
        fontSize: Math.max(8, Math.round(size * (style.short.length > 3 ? 0.27 : 0.36))),
      }}
    >
      {style.short}
    </span>
  );
}
