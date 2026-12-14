"use client";

import React from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function StorefrontShell({
  children,
  demoBarOnly = false,
  hideFooter = false,
}: {
  children: React.ReactNode;
  demoBarOnly?: boolean;
  hideFooter?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-canvas)]">
      <SiteHeader demoBarOnly={demoBarOnly} />
      <main className="flex-1">{children}</main>
      {!hideFooter && <SiteFooter />}
    </div>
  );
}
