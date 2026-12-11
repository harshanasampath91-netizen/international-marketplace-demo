import React from "react";
import type { OrderStatus, PayoutStatus, SellerStatus } from "@/types";

const ORDER_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-sky-50 text-sky-800 border-sky-200",
  processing: "bg-indigo-50 text-indigo-800 border-indigo-200",
  ready_for_shipment: "bg-violet-50 text-violet-800 border-violet-200",
  shipped: "bg-cyan-50 text-cyan-800 border-cyan-200",
  out_for_delivery: "bg-teal-50 text-teal-800 border-teal-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-800 border-rose-200",
  refunded: "bg-slate-100 text-slate-700 border-slate-300",
};

const SELLER_STYLES: Record<SellerStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rejected: "bg-rose-50 text-rose-800 border-rose-200",
  suspended: "bg-slate-100 text-slate-700 border-slate-300",
};

const PAYOUT_STYLES: Record<PayoutStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  approved: "bg-sky-50 text-sky-800 border-sky-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rejected: "bg-rose-50 text-rose-800 border-rose-200",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${ORDER_STYLES[status]}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

export function SellerStatusBadge({ status }: { status: SellerStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${SELLER_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function PayoutStatusBadge({ status }: { status: PayoutStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${PAYOUT_STYLES[status]}`}
    >
      {status}
    </span>
  );
}
