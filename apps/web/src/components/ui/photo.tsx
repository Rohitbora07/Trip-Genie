"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Scenic, type ScenicVariant } from "./scenic";

const EXTS = [".jpg", ".png", ".jpeg", ".webp"];

/** Tries the given path, then common extensions, falling back to Scenic illustration. */
export function Photo({
  src,
  variant = "dusk",
  seed = 1,
  kenburns = false,
  className = "",
}: {
  src?: string;
  variant?: ScenicVariant;
  seed?: number;
  kenburns?: boolean;
  className?: string;
}) {
  const options = useMemo(() => {
    if (!src) return [];
    const base = src.replace(/\.(jpe?g|png|webp)$/i, "");
    return [src, ...EXTS.map((e) => base + e).filter((c) => c !== src)];
  }, [src]);

  const [state, setState] = useState<{ src?: string; idx: number; loaded: boolean }>({
    src,
    idx: 0,
    loaded: false,
  });

  const idx = state.src === src ? state.idx : 0;
  const loaded = state.src === src && state.loaded;
  const activeSrc = options[idx];
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (activeSrc && el && el.complete && el.naturalWidth > 0) {
      setState({ src, idx, loaded: true });
    }
  }, [src, idx, activeSrc]);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <Scenic variant={variant} seed={seed} />
      {activeSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={activeSrc}
          ref={imgRef}
          src={activeSrc}
          alt=""
          onLoad={() => setState({ src, idx, loaded: true })}
          onError={() => setState({ src, idx: idx + 1, loaded: false })}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1200ms] ${
            loaded ? "opacity-100" : "opacity-0"
          } ${kenburns ? "animate-kenburns" : ""}`}
        />
      )}
    </div>
  );
}
