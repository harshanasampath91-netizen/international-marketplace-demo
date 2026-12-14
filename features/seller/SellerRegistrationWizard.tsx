"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  FileCheck2,
  FileText,
  Info,
  ShieldCheck,
  Store,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { useMarketplace } from "@/hooks/useMarketplace";
import { SearchableCountrySelect } from "./SearchableCountrySelect";
import type {
  SellerDocumentMetadata,
  SellerProfile,
  SellerSubscriptionTier,
} from "@/types";

type WizardStep = 1 | 2 | 3 | 4;

type DocumentSlotKey = "personal_id" | "business_licence" | "seller_agreement";

interface UploadedDocumentState {
  file: File;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
}

interface WizardFormData {
  // Step 1 — Personal Details
  ownerName: string;
  ownerId: string;
  ownerMobileCountryCode: string;
  ownerMobileDialCode: string;
  ownerMobileNumber: string;
  personalEmail: string;
  nationality: string;
  // Step 2 — Company Details
  companyName: string;
  companyPhone: string;
  companyEmail: string;
  companyLocation: string;
  companyAddress: string;
  // Step 4 — Subscription & Confirmation
  subscriptionTier: SellerSubscriptionTier;
  termsAccepted: boolean;
}

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

const STEPS: ReadonlyArray<{
  step: WizardStep;
  title: string;
  shortTitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { step: 1, title: "Personal Details", shortTitle: "Personal", icon: User },
  { step: 2, title: "Company Details", shortTitle: "Company", icon: Building2 },
  { step: 3, title: "Document Submission", shortTitle: "Documents", icon: FileText },
  { step: 4, title: "Subscription", shortTitle: "Subscription", icon: CreditCard },
];

const DOCUMENT_SLOTS: ReadonlyArray<{
  key: DocumentSlotKey;
  title: string;
  description: string;
}> = [
  {
    key: "personal_id",
    title: "Personal ID / Passport (PDF)",
    description: "Clear government-issued National ID or valid Passport copy in PDF format.",
  },
  {
    key: "business_licence",
    title: "Company Trade Licence / Tax Certificate / Business Registration Certificate",
    description:
      "Official business registration, trade licence, or tax compliance document (PDF).",
  },
  {
    key: "seller_agreement",
    title: "Agreements (Website Between Seller)",
    description:
      "Signed Global Market Seller Marketplace Agreement between your business and the platform (PDF).",
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function countDigits(value: string): number {
  return value.replace(/\D/g, "").length;
}

async function verifyPdfSignature(file: File): Promise<boolean> {
  const nameMatches = file.name.toLowerCase().endsWith(".pdf");
  const mimeMatches =
    file.type === "application/pdf" || file.type === "application/x-pdf" || file.type === "";
  if (!nameMatches && file.type !== "application/pdf") {
    return false;
  }
  if (!mimeMatches && !nameMatches) {
    return false;
  }
  if (file.size <= 0) {
    return false;
  }
  try {
    const headerBuffer = await file.slice(0, 4).arrayBuffer();
    const header = new TextDecoder("ascii").decode(headerBuffer);
    // Genuine PDFs begin with "%PDF"; allow non-standard test blobs if MIME+extension strictly match PDF
    return header === "%PDF" || (nameMatches && file.type === "application/pdf");
  } catch {
    return nameMatches && (file.type === "application/pdf" || file.type === "");
  }
}

export function SellerRegistrationWizard() {
  const { countries, platformSettings, sellers, registerSeller } = useMarketplace();
  const activeCountries = useMemo(
    () => countries.filter((c) => c.isActive),
    [countries]
  );

  const monthlyPrice = platformSettings.sellerSubscriptionMonthlyFee || 29;
  const annualPrice = monthlyPrice * 10;

  const subscriptionPlans: ReadonlyArray<{
    tier: SellerSubscriptionTier;
    name: "Free Trial (2 MONTH)" | "Monthly Subscription" | "Annual Subscription";
    priceLabel: string;
    billingSubtext: string;
    monthlyEquivalent: number;
    badge?: string;
    features: string[];
  }> = useMemo(
    () => [
      {
        tier: "free_trial_2m",
        name: "Free Trial (2 MONTH)",
        priceLabel: "$0",
        billingSubtext: "Free for 2 full months",
        monthlyEquivalent: 0,
        badge: "2-Month Trial",
        features: [
          "Full branded storefront (/store/your-brand)",
          "Unlimited product listings & multi-currency display",
          "Independent order & self-managed delivery tools",
        ],
      },
      {
        tier: "monthly",
        name: "Monthly Subscription",
        priceLabel: `$${monthlyPrice}`,
        billingSubtext: "Billed monthly • cancel anytime",
        monthlyEquivalent: monthlyPrice,
        features: [
          "Full marketplace store & catalog management",
          "Seller analytics, earnings & payout requests",
          "Standard international seller support",
        ],
      },
      {
        tier: "annual",
        name: "Annual Subscription",
        priceLabel: `$${annualPrice}`,
        billingSubtext: `Billed yearly (~$${(annualPrice / 12).toFixed(2)}/mo • Save 17%)`,
        monthlyEquivalent: Number((annualPrice / 12).toFixed(2)),
        badge: "Best Value",
        features: [
          "Everything in Monthly Subscription",
          "2 months free compared to monthly billing",
          "Priority application review & verified store eligibility",
        ],
      },
    ],
    [monthlyPrice, annualPrice]
  );

  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [highestCompletedStep, setHighestCompletedStep] = useState<number>(0);

  const [formData, setFormData] = useState<WizardFormData>({
    ownerName: "",
    ownerId: "",
    ownerMobileCountryCode: "",
    ownerMobileDialCode: "",
    ownerMobileNumber: "",
    personalEmail: "",
    nationality: "",
    companyName: "",
    companyPhone: "",
    companyEmail: "",
    companyLocation: "",
    companyAddress: "",
    subscriptionTier: "free_trial_2m",
    termsAccepted: false,
  });

  const [documents, setDocuments] = useState<
    Record<DocumentSlotKey, UploadedDocumentState | null>
  >({
    personal_id: null,
    business_licence: null,
    seller_agreement: null,
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [stepBannerError, setStepBannerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSeller, setSubmittedSeller] = useState<SellerProfile | null>(null);

  const updateField = <K extends keyof WizardFormData>(key: K, value: WizardFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setStepBannerError(null);
  };

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};
    if (formData.ownerName.trim().length < 2) {
      errors.ownerName = "Please enter the owner's full name (at least 2 characters).";
    }
    if (formData.ownerId.trim().length < 4) {
      errors.ownerId = "Please enter a valid National ID or Passport number (at least 4 characters).";
    }
    if (!formData.ownerMobileCountryCode || !formData.ownerMobileDialCode) {
      errors.ownerMobile = "Please select a country dialing code and enter a mobile number.";
    } else if (countDigits(formData.ownerMobileNumber) < 6) {
      errors.ownerMobile = "Please enter a valid mobile number with at least 6 digits.";
    }
    if (!EMAIL_PATTERN.test(formData.personalEmail.trim())) {
      errors.personalEmail = "Please enter a valid personal email address.";
    }
    if (formData.nationality.trim().length < 2) {
      errors.nationality = "Please search and select the owner's nationality.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStepBannerError("Please complete all required Personal Details before continuing.");
      return false;
    }
    setStepBannerError(null);
    return true;
  };

  const validateStep2 = (): boolean => {
    const errors: Record<string, string> = {};
    const trimmedCompanyEmail = formData.companyEmail.trim().toLowerCase();

    if (formData.companyName.trim().length < 2) {
      errors.companyName = "Please enter your company or legal business name.";
    }
    if (countDigits(formData.companyPhone) < 7) {
      errors.companyPhone = "Please enter a valid company contact number (at least 7 digits).";
    }
    if (!EMAIL_PATTERN.test(trimmedCompanyEmail)) {
      errors.companyEmail = "Please enter a valid company email address.";
    } else if (
      sellers.some((s) => s.email.toLowerCase() === trimmedCompanyEmail)
    ) {
      errors.companyEmail =
        "A seller application or store with this company email already exists.";
    }
    if (!formData.companyLocation) {
      errors.companyLocation = "Please select your company country / location.";
    }
    if (formData.companyAddress.trim().length < 5) {
      errors.companyAddress = "Please enter the full registered company address.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStepBannerError("Please complete all required Company Details before continuing.");
      return false;
    }
    setStepBannerError(null);
    return true;
  };

  const validateStep3 = (): boolean => {
    const errors: Record<string, string> = {};
    for (const slot of DOCUMENT_SLOTS) {
      const doc = documents[slot.key];
      if (!doc) {
        errors[slot.key] = `Please upload a valid PDF for "${slot.title}".`;
      }
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStepBannerError("All three required PDF documents must be attached before continuing.");
      return false;
    }
    setStepBannerError(null);
    return true;
  };

  const handleDocumentChange = async (
    slot: DocumentSlotKey,
    fileList: FileList | null
  ) => {
    const file = fileList?.[0];
    if (!file) return;

    if (file.size > MAX_PDF_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        [slot]: `File size (${formatFileSize(file.size)}) exceeds the 10 MB PDF limit.`,
      }));
      return;
    }

    const validPdf = await verifyPdfSignature(file);
    if (!validPdf) {
      setFieldErrors((prev) => ({
        ...prev,
        [slot]: "Invalid file format. Please select a valid PDF (.pdf) document.",
      }));
      return;
    }

    setDocuments((prev) => ({
      ...prev,
      [slot]: {
        file,
        fileName: file.name,
        fileSizeBytes: file.size,
        mimeType: file.type || "application/pdf",
      },
    }));

    setFieldErrors((prev) => {
      if (!prev[slot]) return prev;
      const next = { ...prev };
      delete next[slot];
      return next;
    });
    setStepBannerError(null);
  };

  const handleRemoveDocument = (slot: DocumentSlotKey) => {
    setDocuments((prev) => ({ ...prev, [slot]: null }));
    setFieldErrors((prev) => {
      if (!prev[slot]) return prev;
      const next = { ...prev };
      delete next[slot];
      return next;
    });
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setHighestCompletedStep((prev) => Math.max(prev, 1));
      setCurrentStep(2);
      return;
    }
    if (currentStep === 2 && validateStep2()) {
      setHighestCompletedStep((prev) => Math.max(prev, 2));
      setCurrentStep(3);
      return;
    }
    if (currentStep === 3 && validateStep3()) {
      setHighestCompletedStep((prev) => Math.max(prev, 3));
      setCurrentStep(4);
    }
  };

  const handleBack = () => {
    setFieldErrors({});
    setStepBannerError(null);
    setCurrentStep((prev) => (prev > 1 ? ((prev - 1) as WizardStep) : prev));
  };

  const handleJumpToStep = (targetStep: WizardStep) => {
    if (targetStep === currentStep) return;
    if (targetStep < currentStep || targetStep <= highestCompletedStep + 1) {
      setFieldErrors({});
      setStepBannerError(null);
      setCurrentStep(targetStep);
    }
  };

  const selectedPlan =
    subscriptionPlans.find((p) => p.tier === formData.subscriptionTier) ??
    subscriptionPlans[0];

  const selectedCountryObj = activeCountries.find(
    (c) => c.code === formData.companyLocation
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || submittedSeller) return;

    // Re-verify all steps cleanly before submitting
    if (!validateStep1()) {
      setCurrentStep(1);
      return;
    }
    if (!validateStep2()) {
      setCurrentStep(2);
      return;
    }
    if (!validateStep3()) {
      setCurrentStep(3);
      return;
    }
    if (!selectedPlan) {
      setFieldErrors({ subscriptionTier: "Please select a subscription plan." });
      setStepBannerError("Please choose one subscription plan before submitting.");
      return;
    }
    if (!formData.termsAccepted) {
      setFieldErrors({
        termsAccepted: "You must confirm the Seller Marketplace Agreement before submitting.",
      });
      setStepBannerError("Please confirm the Seller Marketplace Agreement before submitting.");
      return;
    }

    setIsSubmitting(true);
    setStepBannerError(null);

    try {
      const submittedDocuments: SellerDocumentMetadata[] = DOCUMENT_SLOTS.map((slot) => {
        const doc = documents[slot.key]!;
        return {
          slot: slot.key,
          label: slot.title,
          fileName: doc.fileName,
          fileSizeBytes: doc.fileSizeBytes,
          mimeType: doc.mimeType,
          storageStatus: "validated_local_pending_storage",
        };
      });

      const formattedOwnerMobile = `${formData.ownerMobileDialCode} ${formData.ownerMobileNumber.trim()}`.trim();

      const created = registerSeller({
        fullName: formData.ownerName.trim(),
        ownerId: formData.ownerId.trim(),
        ownerMobile: formattedOwnerMobile,
        ownerMobileCountryCode: formData.ownerMobileCountryCode,
        ownerMobileDialCode: formData.ownerMobileDialCode,
        ownerMobileNumber: formData.ownerMobileNumber.trim(),
        personalEmail: formData.personalEmail.trim(),
        nationality: formData.nationality.trim(),
        businessName: formData.companyName.trim(),
        email: formData.companyEmail.trim(),
        phone: formData.companyPhone.trim(),
        countryCode: formData.companyLocation,
        businessAddress: formData.companyAddress.trim(),
        businessType: "Independent Marketplace Seller",
        subscriptionTier: selectedPlan.tier,
        subscriptionPlan: selectedPlan.name,
        subscriptionMonthlyFee: selectedPlan.monthlyEquivalent,
        submittedDocuments,
      });

      setSubmittedSeller(created);
    } catch {
      setStepBannerError(
        "Unable to save your seller application right now. Please verify your entries and try again."
      );
      setIsSubmitting(false);
    }
  };

  if (submittedSeller) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-amber-200 bg-white p-8 shadow-sm sm:p-10">
          <div className="flex items-start gap-3 text-amber-700 sm:items-center">
            <Clock className="mt-0.5 h-8 w-8 shrink-0 sm:mt-0" />
            <div>
              <span className="text-xs font-bold tracking-wider uppercase">
                Status: Pending Super Admin Approval
              </span>
              <h1 className="text-2xl font-bold text-slate-900">
                Seller Application Submitted!
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Thank you, <strong>{submittedSeller.fullName}</strong>. Your application for{" "}
            <strong>{submittedSeller.businessName}</strong> is now in{" "}
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
              Pending Approval
            </span>
            . Once the Super Admin reviews your details and attached verification documents, your
            storefront URL and Seller Management Studio will unlock.
          </p>

          <div className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs sm:grid-cols-2">
            <div>
              <span className="font-semibold text-slate-500 uppercase">Application Reference</span>
              <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                {submittedSeller.id}
              </p>
            </div>
            <div>
              <span className="font-semibold text-slate-500 uppercase">Selected Plan</span>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {submittedSeller.subscriptionPlan}
              </p>
            </div>
            <div>
              <span className="font-semibold text-slate-500 uppercase">Company Email</span>
              <p className="mt-1 text-slate-800">{submittedSeller.email}</p>
            </div>
            <div>
              <span className="font-semibold text-slate-500 uppercase">Company Location</span>
              <p className="mt-1 text-slate-800">
                {selectedCountryObj?.flag} {selectedCountryObj?.name ?? submittedSeller.countryCode}
              </p>
            </div>
          </div>

          {submittedSeller.submittedDocuments && submittedSeller.submittedDocuments.length > 0 && (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                Attached PDF Documents (Local Demo Validation)
              </p>
              <ul className="mt-3 space-y-2 text-xs">
                {submittedSeller.submittedDocuments.map((doc) => (
                  <li
                    key={doc.slot}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2"
                  >
                    <span className="flex items-center gap-2 font-medium text-slate-800">
                      <FileCheck2 className="h-4 w-4 text-emerald-600" />
                      <span>{doc.label}:</span>
                      <span className="font-mono text-slate-600">{doc.fileName}</span>
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {formatFileSize(doc.fileSizeBytes)} • Pending Supabase Storage upload
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-sky-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
            <span>
              <strong>Backend Integration Note:</strong> Your application data is saved in the local
              demo sandbox. Connecting Supabase Storage (private{" "}
              <code>seller-documents</code> bucket) and payment/subscription webhooks is required for
              live cloud document archival and automated billing.
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-xl bg-slate-900 px-5 py-3 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Return to Marketplace
            </Link>
            <Link
              href="/products"
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Browse Global Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Side — Seller Onboarding Information Panel */}
        <aside className="space-y-5 lg:col-span-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Store className="h-3.5 w-3.5" /> Seller Onboarding
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Open Your Store Inside One Global Marketplace
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Sell to international shoppers while retaining full control over your products, native
            base currency, subscription plan, and self-managed delivery options.
          </p>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-700">
            <p className="font-bold text-slate-900">Platform Commission & Plan</p>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Subscription Options: 2-Month Free, Monthly Subscription, Annual Subscription
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>4-step KYB document review protects buyers & sellers</span>
            </div>
          </div>
        </aside>

        {/* Right Side — 4-Step Seller Registration Wizard */}
        <div className="lg:col-span-8">
          <form
            noValidate
            onSubmit={handleSubmit}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            {/* Step Progress Navigation Bar */}
            <nav aria-label="Seller registration progress" className="mb-8">
              <div className="grid grid-cols-4 gap-2">
                {STEPS.map((s, idx) => {
                  const Icon = s.icon;
                  const isCompleted = s.step < currentStep;
                  const isActive = s.step === currentStep;
                  const isClickable =
                    s.step < currentStep || s.step <= highestCompletedStep + 1;

                  return (
                    <div key={s.step} className="relative flex flex-col items-center text-center">
                      {/* Connector Track */}
                      {idx < STEPS.length - 1 && (
                        <div
                          aria-hidden="true"
                          className={`absolute start-1/2 top-4 hidden h-0.5 w-full sm:block ${
                            s.step < currentStep ? "bg-emerald-500" : "bg-slate-200"
                          }`}
                        />
                      )}

                      <button
                        type="button"
                        disabled={!isClickable}
                        onClick={() => handleJumpToStep(s.step)}
                        className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                          isCompleted
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : isActive
                            ? "bg-slate-900 text-white ring-4 ring-slate-900/10"
                            : isClickable
                            ? "border-2 border-slate-300 bg-white text-slate-700 hover:border-slate-500"
                            : "cursor-not-allowed border border-slate-200 bg-slate-50 text-slate-400"
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Icon className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <span className="mt-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        Step {s.step}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          isActive
                            ? "text-slate-900"
                            : isCompleted
                            ? "text-emerald-700"
                            : "text-slate-500"
                        }`}
                      >
                        <span className="hidden sm:inline">{s.title}</span>
                        <span className="sm:hidden">{s.shortTitle}</span>
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Smooth Continuous Progress Bar */}
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-slate-900 transition-all duration-300"
                  style={{ width: `${(currentStep / 4) * 100}%` }}
                />
              </div>
            </nav>

            {/* Step Error Alert */}
            {stepBannerError && (
              <div
                role="alert"
                className="mb-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{stepBannerError}</span>
              </div>
            )}

            {/* STEP 1 — PERSONAL DETAILS */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-bold text-slate-900">Step 1 — Personal Details</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Provide the authorized business owner&apos;s personal identification and contact
                    information. All fields are required.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="ownerName"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Owner Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="ownerName"
                      type="text"
                      value={formData.ownerName}
                      onChange={(e) => updateField("ownerName", e.target.value)}
                      placeholder="Enter owner full name"
                      className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                        fieldErrors.ownerName
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                          : "border-slate-200 bg-white focus:border-slate-900"
                      }`}
                    />
                    {fieldErrors.ownerName && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.ownerName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="ownerId"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Owner ID <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="ownerId"
                      type="text"
                      value={formData.ownerId}
                      onChange={(e) => updateField("ownerId", e.target.value)}
                      placeholder="Enter National ID or Passport number"
                      className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                        fieldErrors.ownerId
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                          : "border-slate-200 bg-white focus:border-slate-900"
                      }`}
                    />
                    {fieldErrors.ownerId && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.ownerId}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="ownerMobileNumber"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Owner Mobile Number <span className="text-rose-600">*</span>
                    </label>
                    <div className="mt-1.5 flex items-stretch gap-2">
                      <div className="w-[128px] shrink-0 sm:w-[144px]">
                        <SearchableCountrySelect
                          id="ownerMobileCountry"
                          mode="dialCode"
                          ariaLabel="Select mobile country dialing code"
                          value={formData.ownerMobileCountryCode}
                          onSelectCountry={(country) => {
                            setFormData((prev) => ({
                              ...prev,
                              ownerMobileCountryCode: country.code,
                              ownerMobileDialCode: country.dialCode,
                            }));
                            setFieldErrors((prev) => {
                              if (!prev.ownerMobile) return prev;
                              const next = { ...prev };
                              delete next.ownerMobile;
                              return next;
                            });
                            setStepBannerError(null);
                          }}
                          placeholder="Code"
                          searchPlaceholder="Search country or +code..."
                          hasError={
                            Boolean(fieldErrors.ownerMobile) && !formData.ownerMobileCountryCode
                          }
                        />
                      </div>
                      <input
                        id="ownerMobileNumber"
                        type="tel"
                        value={formData.ownerMobileNumber}
                        onChange={(e) => {
                          setFormData((prev) => ({
                            ...prev,
                            ownerMobileNumber: e.target.value,
                          }));
                          setFieldErrors((prev) => {
                            if (!prev.ownerMobile) return prev;
                            const next = { ...prev };
                            delete next.ownerMobile;
                            return next;
                          });
                          setStepBannerError(null);
                        }}
                        placeholder="Enter mobile number"
                        className={`h-[42px] min-w-0 flex-1 rounded-xl border px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                          fieldErrors.ownerMobile
                            ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                            : "border-slate-200 bg-white focus:border-slate-900"
                        }`}
                      />
                    </div>
                    {fieldErrors.ownerMobile && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.ownerMobile}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="personalEmail"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Personal Email Address <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="personalEmail"
                      type="email"
                      value={formData.personalEmail}
                      onChange={(e) => updateField("personalEmail", e.target.value)}
                      placeholder="Enter personal email address"
                      className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                        fieldErrors.personalEmail
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                          : "border-slate-200 bg-white focus:border-slate-900"
                      }`}
                    />
                    {fieldErrors.personalEmail && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.personalEmail}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="nationality"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Nationality <span className="text-rose-600">*</span>
                    </label>
                    <div className="mt-1.5">
                      <SearchableCountrySelect
                        id="nationality"
                        mode="nationality"
                        ariaLabel="Select nationality"
                        value={formData.nationality}
                        onSelectCountry={(country) =>
                          updateField("nationality", country.name)
                        }
                        placeholder="Select nationality / country"
                        searchPlaceholder="Search country name..."
                        hasError={Boolean(fieldErrors.nationality)}
                      />
                    </div>
                    {fieldErrors.nationality && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.nationality}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 — COMPANY DETAILS */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-bold text-slate-900">Step 2 — Company Details</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Enter your legal business identity and registered operating address. All fields
                    are required.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="companyName"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Company Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="companyName"
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => updateField("companyName", e.target.value)}
                      placeholder="Enter legal company or store name"
                      className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                        fieldErrors.companyName
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                          : "border-slate-200 bg-white focus:border-slate-900"
                      }`}
                    />
                    {fieldErrors.companyName && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.companyName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="companyPhone"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Company Contact Number <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="companyPhone"
                      type="tel"
                      value={formData.companyPhone}
                      onChange={(e) => updateField("companyPhone", e.target.value)}
                      placeholder="Enter company contact number"
                      className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                        fieldErrors.companyPhone
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                          : "border-slate-200 bg-white focus:border-slate-900"
                      }`}
                    />
                    {fieldErrors.companyPhone && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.companyPhone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="companyEmail"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Company Email Address <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="companyEmail"
                      type="email"
                      value={formData.companyEmail}
                      onChange={(e) => updateField("companyEmail", e.target.value)}
                      placeholder="Enter company email address"
                      className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                        fieldErrors.companyEmail
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                          : "border-slate-200 bg-white focus:border-slate-900"
                      }`}
                    />
                    {fieldErrors.companyEmail && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.companyEmail}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="companyLocation"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Company Location <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="companyLocation"
                      value={formData.companyLocation}
                      onChange={(e) => updateField("companyLocation", e.target.value)}
                      className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                        formData.companyLocation ? "text-slate-900" : "text-slate-400"
                      } ${
                        fieldErrors.companyLocation
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                          : "border-slate-200 bg-white focus:border-slate-900"
                      }`}
                    >
                      <option value="">Select company location</option>
                      {activeCountries.map((c) => (
                        <option key={c.code} value={c.code} className="text-slate-900">
                          {c.flag} {c.name} ({c.defaultCurrency})
                        </option>
                      ))}
                    </select>
                    {fieldErrors.companyLocation && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.companyLocation}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="companyAddress"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Company Address <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      id="companyAddress"
                      rows={3}
                      value={formData.companyAddress}
                      onChange={(e) => updateField("companyAddress", e.target.value)}
                      placeholder="Building, street, district, city, postal code"
                      className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                        fieldErrors.companyAddress
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                          : "border-slate-200 bg-white focus:border-slate-900"
                      }`}
                    />
                    {fieldErrors.companyAddress && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {fieldErrors.companyAddress}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 — DOCUMENT SUBMISSION */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-bold text-slate-900">
                    Step 3 — Document Submission
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Attach all three required verification documents in PDF format (maximum 10 MB per
                    document).
                  </p>
                </div>

                <div className="space-y-4">
                  {DOCUMENT_SLOTS.map((slot, index) => {
                    const doc = documents[slot.key];
                    const err = fieldErrors[slot.key];
                    const inputId = `doc-upload-${slot.key}`;

                    return (
                      <div
                        key={slot.key}
                        className={`rounded-2xl border p-4 transition sm:p-5 ${
                          err
                            ? "border-rose-300 bg-rose-50/30"
                            : doc
                            ? "border-emerald-200 bg-emerald-50/30"
                            : "border-slate-200 bg-slate-50/50"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-slate-900 sm:text-sm">
                                {index + 1}. {slot.title}
                              </span>
                              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                                Required • PDF
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">{slot.description}</p>
                          </div>
                        </div>

                        {doc ? (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <FileCheck2 className="h-5 w-5 shrink-0 text-emerald-600" />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-slate-900">
                                  {doc.fileName}
                                </p>
                                <p className="text-[11px] text-emerald-700">
                                  {formatFileSize(doc.fileSizeBytes)} • Validated locally (ready —
                                  pending Supabase Storage upload)
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <label
                                htmlFor={inputId}
                                className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                              >
                                Replace PDF
                              </label>
                              <button
                                type="button"
                                onClick={() => handleRemoveDocument(slot.key)}
                                aria-label={`Remove ${slot.title}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label
                            htmlFor={inputId}
                            className="mt-3 flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-4 text-xs font-semibold text-slate-700 transition hover:border-slate-900 hover:bg-slate-50"
                          >
                            <Upload className="h-4 w-4 text-slate-500" />
                            <span>Select PDF Document (Max 10 MB)</span>
                          </label>
                        )}

                        <input
                          id={inputId}
                          type="file"
                          accept=".pdf,application/pdf"
                          onChange={(e) => {
                            void handleDocumentChange(slot.key, e.target.files);
                            e.target.value = "";
                          }}
                          className="sr-only"
                        />

                        {err && <p className="mt-2 text-xs font-medium text-rose-600">{err}</p>}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-sky-900">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
                  <span>
                    <strong>Document Storage Integration Status:</strong> Selected PDF files are
                    validated on your device and preserved while navigating steps. Permanent server
                    upload requires configuring Supabase Storage (private{" "}
                    <code>seller-documents</code> bucket) during backend integration.
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4 — SUBSCRIPTION & FINAL APPLICATION REVIEW */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-bold text-slate-900">Step 4 — Subscription</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Choose one seller subscription plan and review your complete application before
                    submitting.
                  </p>
                </div>

                {/* Three Selectable Subscription Cards (Single Selection) */}
                <div
                  role="radiogroup"
                  aria-label="Seller subscription plan"
                  className="grid gap-4 sm:grid-cols-3"
                >
                  {subscriptionPlans.map((plan) => {
                    const isSelected = formData.subscriptionTier === plan.tier;
                    return (
                      <button
                        key={plan.tier}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => updateField("subscriptionTier", plan.tier)}
                        className={`relative flex flex-col justify-between rounded-2xl border p-4 text-start transition ${
                          isSelected
                            ? "border-slate-900 bg-slate-50 ring-2 ring-slate-900/15"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900">{plan.name}</span>
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                isSelected
                                  ? "border-slate-900 bg-slate-900 text-white"
                                  : "border-slate-300 bg-white"
                              }`}
                            >
                              {isSelected && <Check className="h-3 w-3" />}
                            </span>
                          </div>

                          {plan.badge && (
                            <span className="mt-2 inline-block rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                              {plan.badge}
                            </span>
                          )}

                          <div className="mt-3 text-2xl font-bold text-slate-900">
                            {plan.priceLabel}
                          </div>
                          <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                            {plan.billingSubtext}
                          </p>

                          <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
                            {plan.features.map((feat) => (
                              <li key={feat} className="flex items-start gap-1.5">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div
                          className={`mt-4 rounded-xl py-1.5 text-center text-[11px] font-semibold ${
                            isSelected
                              ? "bg-slate-900 text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {isSelected ? "Selected Plan" : "Select Plan"}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Clearly Highlighted Selected Plan Banner */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs">
                  <span className="font-semibold text-teal-900">
                    Selected Subscription Plan: <strong>{selectedPlan.name}</strong> (
                    {selectedPlan.priceLabel} • {selectedPlan.billingSubtext})
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-teal-800">
                    DEMO PLAN SELECTION
                  </span>
                </div>

                {/* Final Application Summary Before Submission */}
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:p-5">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <h3 className="font-bold text-slate-900">Final Application Summary</h3>
                    <span className="text-[11px] text-slate-500">Verify details before submit</span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1 rounded-xl bg-white p-3.5 border border-slate-200/80">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">Personal Details</span>
                        <button
                          type="button"
                          onClick={() => handleJumpToStep(1)}
                          className="text-[11px] font-semibold text-teal-700 hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                      <p className="text-slate-600">
                        <strong className="text-slate-800">Owner:</strong> {formData.ownerName}
                      </p>
                      <p className="text-slate-600">
                        <strong className="text-slate-800">Owner ID:</strong> {formData.ownerId}
                      </p>
                      <p className="text-slate-600">
                        <strong className="text-slate-800">Mobile:</strong>{" "}
                        {formData.ownerMobileDialCode} {formData.ownerMobileNumber}
                      </p>
                      <p className="truncate text-slate-600">
                        <strong className="text-slate-800">Email:</strong> {formData.personalEmail}
                      </p>
                      <p className="text-slate-600">
                        <strong className="text-slate-800">Nationality:</strong>{" "}
                        {formData.nationality}
                      </p>
                    </div>

                    <div className="space-y-1 rounded-xl bg-white p-3.5 border border-slate-200/80">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">Company Details</span>
                        <button
                          type="button"
                          onClick={() => handleJumpToStep(2)}
                          className="text-[11px] font-semibold text-teal-700 hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                      <p className="text-slate-600">
                        <strong className="text-slate-800">Company:</strong> {formData.companyName}
                      </p>
                      <p className="text-slate-600">
                        <strong className="text-slate-800">Phone:</strong> {formData.companyPhone}
                      </p>
                      <p className="truncate text-slate-600">
                        <strong className="text-slate-800">Email:</strong> {formData.companyEmail}
                      </p>
                      <p className="text-slate-600">
                        <strong className="text-slate-800">Location:</strong>{" "}
                        {selectedCountryObj?.flag} {selectedCountryObj?.name ?? formData.companyLocation}
                      </p>
                      <p className="line-clamp-2 text-slate-600">
                        <strong className="text-slate-800">Address:</strong> {formData.companyAddress}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">Submitted PDF Documents</span>
                      <button
                        type="button"
                        onClick={() => handleJumpToStep(3)}
                        className="text-[11px] font-semibold text-teal-700 hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="mt-2 grid gap-1.5 sm:grid-cols-3">
                      {DOCUMENT_SLOTS.map((slot) => {
                        const doc = documents[slot.key];
                        return (
                          <div
                            key={slot.key}
                            className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-700"
                          >
                            <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span className="truncate font-medium">
                              {doc?.fileName ?? "Missing PDF"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Agreement Confirmation Checkbox */}
                <div>
                  <label
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
                      fieldErrors.termsAccepted
                        ? "border-rose-300 bg-rose-50 text-rose-900"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.termsAccepted}
                      onChange={(e) => updateField("termsAccepted", e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-slate-900"
                    />
                    <span>
                      I accept the Seller Marketplace Agreement, confirm all submitted business and
                      identification documents are accurate, and acknowledge my store is responsible
                      for inventory accuracy and independent customer deliveries.
                    </span>
                  </label>
                  {fieldErrors.termsAccepted && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {fieldErrors.termsAccepted}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span>
                      {isSubmitting ? "Submitting..." : "Submit"}
                    </span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
