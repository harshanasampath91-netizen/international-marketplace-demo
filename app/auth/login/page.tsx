"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { KeyRound, ShieldCheck, UserCheck } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";

export default function AuthLoginPage() {
  const router = useRouter();
  const { countries, loginAsCustomer, switchDemoRole } = useMarketplace();
  const [mode, setMode] = useState<"login" | "register" | "recover">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("sophia.fernando@customer-demo.example");
  const [password, setPassword] = useState("demo-password");
  const [countryCode, setCountryCode] = useState("US");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "recover") {
      setMessage("Password recovery link flow simulated (configure Supabase SMTP for live emails).");
      return;
    }
    loginAsCustomer(email, mode === "register" ? name : undefined, countryCode);
    router.push("/account");
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            Supabase Auth Ready + Instant Demo Access
          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            {mode === "login"
              ? "Sign In to Marketplace"
              : mode === "register"
              ? "Create Customer Account"
              : "Password Recovery"}
          </h1>

          <div className="mt-5 flex gap-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setMode("login"); setMessage(null); }}
              className={`flex-1 rounded-lg py-2 ${mode === "login" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode("register"); setMessage(null); }}
              className={`flex-1 rounded-lg py-2 ${mode === "register" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => { setMode("recover"); setMessage(null); }}
              className={`flex-1 rounded-lg py-2 ${mode === "recover" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`}
            >
              Reset
            </button>
          </div>

          {message && (
            <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "register" && (
              <div>
                <label className="text-xs font-medium text-slate-700">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-slate-700">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>

            {mode !== "recover" && (
              <div>
                <label className="text-xs font-medium text-slate-700">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

            {mode === "register" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-slate-700">Country</label>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">Phone Number</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555 0199"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <KeyRound className="h-4 w-4" />
              {mode === "login"
                ? "Sign In"
                : mode === "register"
                ? "Create Customer Account"
                : "Send Recovery Link"}
            </button>
          </form>

          {/* One-Click Safe Demo Role Launchers */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Quick Demo Role Access
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => { switchDemoRole("customer"); router.push("/account"); }}
                className="rounded-xl border border-slate-200 bg-slate-50 py-2 font-semibold text-slate-800 hover:bg-slate-100"
              >
                <UserCheck className="mx-auto mb-1 h-4 w-4" />
                Customer
              </button>
              <button
                type="button"
                onClick={() => { switchDemoRole("seller", "sel-1"); router.push("/seller/dashboard"); }}
                className="rounded-xl border border-emerald-200 bg-emerald-50 py-2 font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                Seller Studio
              </button>
              <button
                type="button"
                onClick={() => { switchDemoRole("super_admin"); router.push("/admin"); }}
                className="rounded-xl border border-amber-200 bg-amber-50 py-2 font-semibold text-amber-900 hover:bg-amber-100"
              >
                Super Admin
              </button>
            </div>
            <p className="mt-4 text-center text-xs text-slate-500">
              Want to sell on the marketplace?{" "}
              <Link href="/seller/register" className="font-semibold text-emerald-700 hover:underline">
                Apply as a Seller →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
