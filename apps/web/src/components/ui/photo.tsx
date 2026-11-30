"use client";

import { useEffect, useRef, useState } from "react";
import { Scenic, type ScenicVariant } from "./scenic";

/** Photo that fades in over an illustrated placeholder. Missing files silently keep the illustration. */
export function Photo({ src, variant = "dusk", seed = 1, kenburns = false, className = "" }: { src?: string; variant?: ScenicVariant; seed?: number; kenburns?: boolean; className?: string }) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (src && el && el.complete && el.naturalWidth > 0) {
      setLoadedSrc(src);
    }
  }, [src]);

  const loaded = Boolean(src && loadedSrc === src);
  const failed = Boolean(src && failedSrc === src);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <Scenic variant={variant} seed={seed} />
      {src && !failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          ref={imgRef}
          src={src}
          alt=""
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1200ms] ${loaded ? "opacity-100" : "opacity-0"} ${kenburns ? "animate-kenburns" : ""}`}
        />
      )}
    </div>
  );
}
