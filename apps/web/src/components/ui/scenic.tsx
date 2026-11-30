import { useId } from "react";

export type ScenicVariant = "dusk" | "alpine" | "coast" | "desert" | "lagoon";

const PALETTES: Record<ScenicVariant, { sky: [string, string, string]; sun: string; layers: string[] }> = {
  dusk:   { sky: ["#25324A", "#A5634E", "#E4A56F"], sun: "#F1CB8C", layers: ["#7A5F72", "#55506B", "#323A55", "#1A2236"] },
  alpine: { sky: ["#1D3B34", "#58806C", "#D2D9B9"], sun: "#EFE3B8", layers: ["#7FA08A", "#4E7A66", "#2D5645", "#17382B"] },
  coast:  { sky: ["#2D5866", "#7CA6A5", "#EBD8B4"], sun: "#F6E6BF", layers: ["#8DB0AA", "#5E8C8C", "#3A6670", "#1F3F4B"] },
  desert: { sky: ["#6E3A2B", "#C77F52", "#F0CD98"], sun: "#F8E2B4", layers: ["#C98E63", "#A5694A", "#7B4A39", "#4A2B26"] },
  lagoon: { sky: ["#3A3F5C", "#8B7390", "#E7B79C"], sun: "#F5D6B0", layers: ["#9B86A0", "#6F6288", "#464670", "#262B4D"] },
};

/** Deterministic pseudo-random ridge line so every cover looks hand-drawn but stable between renders. */
function ridge(seed: number, base: number, amp: number, w = 1200) {
  const pts: string[] = [];
  for (let x = 0; x <= w; x += 40) {
    const y = base - amp * (0.5 * Math.sin(x / 170 + seed) + 0.3 * Math.sin(x / 71 + seed * 2.3) + 0.2 * Math.sin(x / 33 + seed * 4.1));
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M0,600 L${pts.join(" L")} L${w},600 Z`;
}

export function variantFor(name: string): ScenicVariant {
  const keys = Object.keys(PALETTES) as ScenicVariant[];
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return keys[h % keys.length];
}

/** Layered SVG landscape used as a destination cover. Pass `src` to overlay a real photo on top. */
export function Scenic({ variant = "dusk", seed = 1, src, className = "" }: { variant?: ScenicVariant; seed?: number; src?: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  const p = PALETTES[variant];
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sky[0]} /><stop offset=".55" stopColor={p.sky[1]} /><stop offset="1" stopColor={p.sky[2]} />
          </linearGradient>
          <radialGradient id={`${id}g`}><stop offset="0" stopColor={p.sun} stopOpacity=".55" /><stop offset="1" stopColor={p.sun} stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="1200" height="600" fill={`url(#${id}s)`} />
        <circle className="animate-sun" cx={780 + seed * 40} cy="300" r="190" fill={`url(#${id}g)`} />
        <circle className="animate-sun" cx={780 + seed * 40} cy="300" r="58" fill={p.sun} opacity=".92" />
        {p.layers.map((fill, i) => (
          <path key={i} d={ridge(seed + i * 1.7, 360 + i * 70, 90 - i * 12)} fill={fill} opacity={0.55 + i * 0.15} />
        ))}
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />}
    </div>
  );
}
