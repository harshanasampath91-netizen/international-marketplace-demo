import Link from "next/link";
import type { Metadata } from "next";
import { Lock, ShieldAlert } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";

export const metadata: Metadata = {
  title: "Access Restricted",
  description: "Your current account role is not authorized to view this portal.",
};

export default function UnauthorizedPage() {
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
            Access Restricted
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            The requested area requires an authorized role. Super Admin routes are restricted
            exclusively to the Website Owner, and Seller Management Studio is available only to
            approved seller accounts.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Return to Marketplace
            </Link>
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Lock className="h-3.5 w-3.5" />
              Account Sign In
            </Link>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
