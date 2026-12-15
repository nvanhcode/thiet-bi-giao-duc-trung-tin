"use client";

import React, { useEffect, useState } from "react";
import { getWatermarkedUrl, shouldWatermark } from "@/lib/watermark";

type Props = React.ImgHTMLAttributes<HTMLImageElement> & { src?: string };

/**
 * Product image with the brand logo drawn in the bottom-right corner via canvas.
 * Renders the original first (SSR / no-JS), then swaps to the watermarked version.
 */
export default function WatermarkedImage({ src, alt, ...rest }: Props) {
  const [result, setResult] = useState<{ src: string; url: string | null } | null>(null);

  useEffect(() => {
    if (!shouldWatermark(src)) return;
    let alive = true;
    getWatermarkedUrl(src).then((url) => {
      if (alive) setResult({ src, url });
    });
    return () => {
      alive = false;
    };
  }, [src]);

  const displaySrc = result && result.src === src && result.url ? result.url : src;

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={displaySrc} alt={alt} {...rest} />;
}
