"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FilePlus2,
  PackageCheck,
  Sparkles,
  Clock,
  Edit3,
  Trash2,
  MapPin,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { ITEM_STATUS_LABELS } from "@/constants/items";
import { itemService } from "@/services/itemService";
import type { ItemRecord } from "@/types/item";

// Sample fallback records shown until backend /items/lost/me is connected
const SAMPLE_MY_ITEMS: ItemRecord[] = [
  {
    id: "lost-101",
    trackingNumber: "OUSL-L-2026-0142",
    type: "LOST",
    category: "Electronics & Gadgets",
    description: "Black Dell laptop charger (65W USB-C) with a small yellow sticker near the adapter.",
    location: "Nawala Main Campus — Engineering Faculty / ECL Lab",
    occurredAt: "2026-11-28T10:30:00Z",
    status: "POTENTIAL_MATCH",
    photoUrls: [],
    createdAt: "2026-11-28T12:00:00Z",
    updatedAt: "2026-11-28T12:00:00Z",
  },
  {
    id: "lost-102",
    trackingNumber: "OUSL-L-2026-0139",
    type: "LOST",
    category: "Books & Stationery",
    description: "Software Engineering notebook with blue spiral binding and student ID s23010394 written inside.",
    location: "Nawala Main Campus — Main Library",
    occurredAt: "2026-11-25T14:15:00Z",
    status: "ACTIVE",
    photoUrls: [],
    createdAt: "2026-11-25T15:00:00Z",
    updatedAt: "2026-11-25T15:00:00Z",
  },
];

export default function DashboardPage() {
  const [items, setItems] = useState<ItemRecord[]>(SAMPLE_MY_ITEMS);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  useEffect(() => {
    itemService
      .getMyLostItems()
      .then((res) => {
        if (res.data?.length) setItems(res.data);
      })
      .catch(() => {
        // Retain sample preview when backend API is offline
      });
  }, []);

  const filteredItems =
    statusFilter === "ALL"
      ? items
      : items.filter((item) => item.status === statusFilter);

  const handleCancelReport = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "ARCHIVED" } : item
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Lost &amp; Found Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your reported lost items, review potential matches, and manage active reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href={ROUTES.reportLost}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b3b6e] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#082b52]"
          >
            <FilePlus2 className="h-4 w-4" />
            Report Lost Item
          </Link>
          <Link
            href={ROUTES.reportFound}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <PackageCheck className="h-4 w-4 text-[#0b3b6e]" />
            Report Found Item
          </Link>
        </div>
      </div>

      {/* Status Filter Tabs (FR7) */}
      <div className="flex flex-wrap gap-2">
        {["ALL", "ACTIVE", "POTENTIAL_MATCH", "CLAIMED", "ARCHIVED"].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === status
                ? "bg-[#0b3b6e] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {status === "ALL" ? "All Reports" : ITEM_STATUS_LABELS[status]?.label || status}
          </button>
        ))}
      </div>

      {/* Reports List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredItems.map((item) => {
          const badge = ITEM_STATUS_LABELS[item.status] || {
            label: item.status,
            badgeClass: "bg-slate-100 text-slate-700",
          };

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    {item.trackingNumber}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.badgeClass}`}>
                    {badge.label}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                    {item.category}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-900">{item.description}</p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {item.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    Reported: {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {item.status === "POTENTIAL_MATCH" && (
                  <Link
                    href={ROUTES.matches}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-600"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    View Match
                  </Link>
                )}

                <Link
                  href={`/items/lost/${item.id}/edit`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Details
                </Link>

                {item.status !== "ARCHIVED" && (
                  <button
                    type="button"
                    onClick={() => handleCancelReport(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}