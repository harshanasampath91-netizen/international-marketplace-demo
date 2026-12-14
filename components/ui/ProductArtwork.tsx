"use client";

import React, { useState } from "react";

interface ProductArtworkProps {
  src?: string;
  alt: string;
  brand?: string;
  className?: string;
  zoomOnHover?: boolean;
  fit?: "contain" | "cover";
}

const FALLBACK_IMAGE = "/images/products/fallback-product.svg";

export function ProductArtwork({
  src,
  alt,
  className = "",
  zoomOnHover = false,
  fit = "contain",
}: ProductArtworkProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedSrc =
    !src || src.startsWith("svg://") || failedSrc === src ? FALLBACK_IMAGE : src;
  const isFallback = resolvedSrc === FALLBACK_IMAGE;

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-slate-50/70 select-none ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        onError={() => {
          if (src && failedSrc !== src) {
            setFailedSrc(src);
          }
        }}
        className={`h-full w-full transition-transform duration-500 ${
          fit === "cover" || !isFallback ? (fit === "cover" ? "object-cover" : "object-contain p-2.5") : "object-contain p-4"
        } ${zoomOnHover ? "group-hover:scale-105" : ""}`}
      />
    </div>
  );
}
