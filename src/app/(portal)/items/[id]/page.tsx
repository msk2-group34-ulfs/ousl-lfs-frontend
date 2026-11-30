"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, MapPin, Clock, Tag, ShieldCheck } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { ITEM_STATUS_LABELS } from "@/constants/items";
import { itemService } from "@/services/itemService";
import type { ItemRecord } from "@/types/item";

function ItemDetailContent() {
  const params = useParams<{ id: string }>();
  const [item, setItem] = useState<ItemRecord>({
    id: params.id,
    trackingNumber: "OUSL-F-2026-0301",
    type: "FOUND",
    category: "Electronics & Gadgets",
    description:
      "Dell 65W USB-C Laptop Charger found near Lab Workstation 12. Stored safely at the ECL Lab counter.",
    location: "Nawala Main Campus — Engineering Faculty / ECL Lab",
    occurredAt: "2026-11-28T11:15:00Z",
    status: "ACTIVE",
    photoUrls: [],
    createdAt: "2026-11-28T11:30:00Z",
    updatedAt: "2026-11-28T11:30:00Z",
  });

  useEffect(() => {
    itemService
      .getItemById(params.id)
      .then((res) => {
        if (res.data) setItem(res.data);
      })
      .catch(() => {
        // Keep preview item when backend is offline
      });
  }, [params.id]);

  const badge = ITEM_STATUS_LABELS[item.status] || {
    label: item.status,
    badgeClass: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href={ROUTES.items}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0b3b6e] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Browse Items
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-slate-500">
            Tracking ID: {item.trackingNumber}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.badgeClass}`}>
            {badge.label}
          </span>
        </div>

        <h1 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
          {item.category}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          {item.description}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs text-slate-600 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#0b3b6e]" />
            <span>{item.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#0b3b6e]" />
            <span>{new Date(item.occurredAt).toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#0b3b6e]" />
            <span>Report Type: {item.type}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {item.type === "FOUND" && item.status === "ACTIVE" && (
            <Link
              href={`/claims/new?itemId=${item.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0b3b6e] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#082b52]"
            >
              <ShieldCheck className="h-4 w-4" />
              Initiate Ownership Claim
            </Link>
          )}
          <Link
            href={`/items/found/${item.id}/custody`}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Update Custody Info
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ItemDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading item details...</div>}>
      <ItemDetailContent />
    </Suspense>
  );
}