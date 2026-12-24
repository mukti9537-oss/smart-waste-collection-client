"use client";

import { useState } from "react";

type SafeImageProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src?: string;
  fill?: boolean;
};

const FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

export function SafeImage({ src, fill, style, onError, ...props }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const broken = !src || failedSrc === src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={broken ? FALLBACK : src}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      style={{
        backgroundColor: "rgba(255,255,255,0.05)",
        ...(fill
          ? { position: "absolute", inset: 0, height: "100%", width: "100%" }
          : null),
        ...style,
      }}
      onError={(event) => {
        if (src) setFailedSrc(src);
        onError?.(event);
      }}
    />
  );
}
