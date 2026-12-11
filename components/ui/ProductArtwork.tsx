"use client";

import React from "react";
import {
  Briefcase,
  Coffee,
  Cpu,
  Footprints,
  Glasses,
  Headphones,
  Keyboard,
  Lamp,
  Mic,
  Monitor,
  Package,
  Shirt,
  Sparkles,
  Watch,
  Zap,
} from "lucide-react";

interface ProductArtworkProps {
  src: string;
  alt: string;
  brand?: string;
  className?: string;
  zoomOnHover?: boolean;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  coat: Shirt,
  knit: Shirt,
  trousers: Shirt,
  boot: Footprints,
  bag: Briefcase,
  headphones: Headphones,
  dac: Cpu,
  keyboard: Keyboard,
  mic: Mic,
  monitor: Monitor,
  lamp: Lamp,
  ceramic: Coffee,
  linen: Package,
  teapot: Coffee,
  vase: Sparkles,
  serum: Sparkles,
  perfume: Sparkles,
  cream: Sparkles,
  pack: Briefcase,
  bottle: Package,
  recovery: Zap,
  poles: Package,
  glasses: Glasses,
  watch: Watch,
  wallet: Briefcase,
  tea: Coffee,
  coffee: Coffee,
};

export function ProductArtwork({
  src,
  alt,
  brand,
  className = "",
  zoomOnHover = false,
}: ProductArtworkProps) {
  if (!src.startsWith("svg://")) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover ${zoomOnHover ? "transition-transform duration-500 group-hover:scale-105" : ""} ${className}`}
      />
    );
  }

  const [, iconKey = "package", bg = "#f1f5f9", fg = "#0f172a", accent = "#334155", angle = "1"] =
    src.split(":");
  const IconComp = ICON_MAP[iconKey] ?? Package;
  const angleNum = Number(angle) || 1;
  const rotation = angleNum === 2 ? "rotate-6 scale-105" : angleNum === 3 ? "-rotate-6 scale-95" : "";

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden select-none ${className}`}
      style={{ backgroundColor: bg }}
      role="img"
      aria-label={alt}
    >
      {/* Subtle architectural studio grid & pedestal ring */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage: `radial-gradient(${accent}33 1px, transparent 1px)`,
          backgroundSize: "18px 18px",
        }}
      />
      <div
        className="pointer-events-none absolute h-40 w-40 rounded-full opacity-15 blur-xl"
        style={{ backgroundColor: accent }}
      />
      <div
        className={`relative flex flex-col items-center justify-center transition-transform duration-500 ${
          zoomOnHover ? "group-hover:scale-110" : ""
        } ${rotation}`}
      >
        <div
          className="flex h-24 w-24 items-center justify-center rounded-3xl border shadow-sm backdrop-blur-sm"
          style={{
            borderColor: `${accent}30`,
            backgroundColor: "#ffffffcc",
          }}
        >
          <IconComp className="h-11 w-11" style={{ color: fg }} />
        </div>
        {brand && (
          <span
            className="mt-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-widest uppercase"
            style={{ backgroundColor: `${accent}18`, color: fg }}
          >
            {brand}
          </span>
        )}
      </div>
      {angleNum > 1 && (
        <span className="absolute bottom-2.5 right-2.5 rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
          View {angleNum}
        </span>
      )}
    </div>
  );
}
