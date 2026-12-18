"use client";

import * as React from "react";
import Image, { type ImageProps } from "next/image";

/**
 * Wraps `next/image` with automatic fallback to the direct unoptimized asset URL
 * when `/_next/image` optimization fails transiently or hits cold concurrency limits.
 */
export function ResilientImage({ alt, onError, unoptimized, ...props }: ImageProps) {
  const [useDirect, setUseDirect] = React.useState(false);

  return (
    <Image
      {...props}
      alt={alt}
      unoptimized={Boolean(unoptimized || useDirect)}
      onError={(e) => {
        if (!useDirect) {
          setUseDirect(true);
        }
        onError?.(e);
      }}
    />
  );
}
