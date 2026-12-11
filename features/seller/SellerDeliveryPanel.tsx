"use client";

import React, { useState } from "react";
import { Check, Truck } from "lucide-react";
import type { DeliveryMethodType, OrderStatus, SellerSubOrder } from "@/types";
import { useMarketplace } from "@/hooks/useMarketplace";
import { OrderStatusBadge } from "@/components/ui/StatusBadge";

const DELIVERY_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "ready_for_shipment",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "refunded",
];

function DeliveryOrderEditor({ sub }: { sub: SellerSubOrder }) {
  const { updateShipmentDetails } = useMarketplace();
  const [method, setMethod] = useState<DeliveryMethodType>(sub.shipment.deliveryMethod);
  const [courierName, setCourierName] = useState(sub.shipment.courierName ?? "");
  const [trackingNumber, setTrackingNumber] = useState(sub.shipment.trackingNumber ?? "");
  const [personName, setPersonName] = useState(sub.shipment.deliveryPersonName ?? "");
  const [personPhone, setPersonPhone] = useState(sub.shipment.deliveryPersonPhone ?? "");
  const [etaDate, setEtaDate] = useState(sub.shipment.estimatedDeliveryDate ?? "");
  const [status, setStatus] = useState<OrderStatus>(sub.shipment.shipmentStatus);
  const [notes, setNotes] = useState(sub.shipment.deliveryNotes ?? "");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateShipmentDetails(sub.id, {
      deliveryMethod: method,
      courierName: method === "third_party_courier" ? courierName : undefined,
      trackingNumber: method === "third_party_courier" ? trackingNumber : undefined,
      deliveryPersonName: method === "seller_own_delivery" ? personName : undefined,
      deliveryPersonPhone: method === "seller_own_delivery" ? personPhone : undefined,
      estimatedDeliveryDate: etaDate,
      shipmentStatus: status,
      deliveryNotes: notes,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <p className="text-sm font-bold text-slate-900">
            {sub.subOrderNumber} — {sub.customerName}
          </p>
          <p className="text-xs text-slate-500">
            {sub.items.map((i) => `${i.quantity}× ${i.productTitle}`).join(", ")}
          </p>
        </div>
        <OrderStatusBadge status={sub.shipment.shipmentStatus} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <label className="text-xs font-medium text-slate-600">Seller Delivery Method</label>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as DeliveryMethodType)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
          >
            <option value="seller_own_delivery">Seller&apos;s Own Delivery Person</option>
            <option value="third_party_courier">Third-Party Courier Service</option>
            <option value="customer_pickup">Customer Pickup</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">Shipment Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
          >
            {DELIVERY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">Estimated Delivery Date</label>
          <input
            type="date"
            value={etaDate}
            onChange={(e) => setEtaDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
        </div>

        {method === "third_party_courier" && (
          <>
            <div>
              <label className="text-xs font-medium text-slate-600">Courier Name</label>
              <input
                value={courierName}
                onChange={(e) => setCourierName(e.target.value)}
                placeholder="DHL Express / FedEx / Aramex"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600">Tracking Number</label>
              <input
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="AWB / Tracking Code"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </>
        )}

        {method === "seller_own_delivery" && (
          <>
            <div>
              <label className="text-xs font-medium text-slate-600">Delivery Person Name</label>
              <input
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="Rider / Driver Name"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600">Delivery Person Phone</label>
              <input
                value={personPhone}
                onChange={(e) => setPersonPhone(e.target.value)}
                placeholder="+94 71 ..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </>
        )}

        <div className="sm:col-span-3">
          <label className="text-xs font-medium text-slate-600">Delivery Notes (Visible to Customer)</label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Dispatch remarks, pickup address instructions, or gate note..."
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition ${
            saved ? "bg-emerald-600" : "bg-slate-900 hover:bg-slate-800"
          }`}
        >
          {saved ? <Check className="h-3.5 w-3.5" /> : <Truck className="h-3.5 w-3.5" />}
          {saved ? "Tracking Updated!" : "Update Delivery & Notify Buyer"}
        </button>
      </div>
    </form>
  );
}

export function SellerDeliveryPanel({ subOrders }: { subOrders: SellerSubOrder[] }) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-950">
        <strong>Independent Seller Fulfillment Policy:</strong> The marketplace platform does not
        operate a central delivery fleet. You directly arrange and update each shipment using your
        own delivery rider, a third-party courier, or customer pickup.
      </div>
      {subOrders.length === 0 ? (
        <p className="text-sm text-slate-500">No sub-orders to dispatch yet.</p>
      ) : (
        subOrders.map((sub) => <DeliveryOrderEditor key={sub.id} sub={sub} />)
      )}
    </div>
  );
}
