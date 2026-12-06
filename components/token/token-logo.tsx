import { cx } from "@/utils/cx";
import { LOGO_SVG, type LogoKey } from "@/components/token/logo-svg.generated";

const dataUri = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** Round token or wallet logo from the demo set. Unknown symbols fall back to the empty grey disc. */
export function TokenLogo({ symbol, size = 32, className }: { symbol: string; size?: number; className?: string }) {
  const svg = LOGO_SVG[symbol as LogoKey];
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={cx("block shrink-0 rounded-full bg-s2", className)} src={svg ? dataUri(svg) : undefined} width={size} height={size} alt="" />;
}

/**
 * Overlapping logos, as in pair headers and rows. `ring` is the cut-out colour around each logo and `overlap` the
 * negative margin that pulls each one over the last.
 */
export function TokenStack({ symbols, size = 32, overlap = "-ml-2.5", ring = "ring-bg", className }: { symbols: string[]; size?: number; overlap?: string; ring?: string; className?: string }) {
  return (
    <span className={cx("flex shrink-0", className)}>
      {symbols.map((s, i) => (
        <TokenLogo key={`${s}-${i}`} symbol={s} size={size} className={cx("ring-2", ring, i > 0 && overlap)} />
      ))}
    </span>
  );
}
