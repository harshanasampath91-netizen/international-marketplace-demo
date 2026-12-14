"use client";

import React from "react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { SellerRegistrationWizard } from "@/features/seller/SellerRegistrationWizard";

export default function SellerRegisterPage() {
  return (
    <StorefrontShell demoBarOnly hideFooter>
      <SellerRegistrationWizard />
    </StorefrontShell>
  );
}
