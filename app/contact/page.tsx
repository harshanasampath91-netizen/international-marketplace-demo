"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Mail, MapPin, MessageSquare } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { useMarketplace } from "@/hooks/useMarketplace";

export default function ContactPage() {
  const { platformSettings } = useMarketplace();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Order or Delivery Question");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!email.includes("@")) {
      setError("Please provide a valid email address.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Please include at least 10 characters in your message.");
      return;
    }
    setSubmitted(true);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
              <MessageSquare className="h-3.5 w-3.5" /> Marketplace Support
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Contact {platformSettings.brandName}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Reach our central marketplace operations team for seller onboarding inquiries,
              account assistance, or platform feedback.
            </p>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600">
              <p className="flex items-center gap-2 font-medium text-slate-900">
                <Mail className="h-4 w-4 text-emerald-600" />
                {platformSettings.supportEmail}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400" />
                Central Platform Operations (Interactive Demo Environment)
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            {submitted ? (
              <div className="space-y-4 py-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h2 className="text-xl font-bold text-slate-900">Inquiry Recorded (Demo)</h2>
                <p className="text-sm text-slate-600">
                  Your message has been logged in this interactive demo. No external email was
                  dispatched because no live email provider is connected yet.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900">Send a Message</h2>

                {error && (
                  <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-800">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Your Name *</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@example.com"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Topic</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  >
                    <option>Order or Delivery Question</option>
                    <option>Seller Application & Store Setup</option>
                    <option>International Currency & Shipping</option>
                    <option>Technical Feedback</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Message *</label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe how our team can help..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Submit Demo Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
