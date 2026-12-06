import { qrMatrix } from "@/lib/qr";

/** QR code for a short string, drawn as one SVG path on a white tile (scanners need dark on light). */
export function QrCode({ value, label }: { value: string; label: string }) {
  const rows = qrMatrix(value);
  if (!rows) return null;
  const quiet = 3;
  const size = rows.length + quiet * 2;
  const d = rows.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x + quiet} ${y + quiet}h1v1h-1z` : ""))).join("");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges" className="size-full rounded-2xl bg-white">
      <path d={d} fill="#000" />
    </svg>
  );
}
