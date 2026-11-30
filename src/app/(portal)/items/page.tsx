"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Clock,
  Bookmark,
  RotateCcw,
} from "lucide-react";
import {
  ITEM_CATEGORIES,
  ITEM_STATUS_LABELS,
  OUSL_LOCATIONS,
} from "@/constants/items";
import { itemService } from "@/services/itemService";
import type { ItemRecord } from "@/types/item";

const SAMPLE_ITEMS: ItemRecord[] = [
  {
    id: "found-201",
    trackingNumber: "OUSL-F-2026-0301",
    type: "FOUND",
    category: "Electronics & Gadgets",
    description: "Dell 65W USB-C Laptop Charger found near Lab Workstation 12.",
    location: "Nawala Main Campus — Engineering Faculty / ECL Lab",
    occurredAt: "2026-11-28T11:15:00Z",
    status: "ACTIVE",
    photoUrls: [],
    createdAt: "2026-11-28T11:30:00Z",
    updatedAt: "2026-11-28T11:30:00Z",
  },
  {
    id: "found-202",
    trackingNumber: "OUSL-F-2026-0298",
    type: "FOUND",
    category: "Wallets, Purses & Cash",
    description: "Brown leather bi-fold wallet containing university library card.",
    location: "Nawala Main Campus — Cafeteria & Canteen",
    occurredAt: "2026-11-27T13:40:00Z",
    status: "ACTIVE",
    photoUrls: [],
    createdAt: "2026-11-27T14:00:00Z",
    updatedAt: "2026-11-27T14:00:00Z",
  },
  {
    id: "found-203",
    trackingNumber: "OUSL-F-2026-0295",
    type: "FOUND",
    category: "Clothing & Umbrellas",
    description: "Foldable black umbrella left at the reading room entrance.",
    location: "Nawala Main Campus — Main Library",
    occurredAt: "2026-11-26T16:10:00Z",
    status: "ACTIVE",
    photoUrls: [],
    createdAt: "2026-11-26T16:30:00Z",
    updatedAt: "2026-11-26T16:30:00Z",
  },
];

export default function BrowseItemsPage() {
  const [items, setItems] = useState<ItemRecord[]>(SAMPLE_ITEMS);
  const [query, setQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<"relevance" | "date" | "location">("date");
  const [savedNotice, setSavedNotice] = useState(false);

  // Restore saved filter preferences on mount (FR12)
  useEffect(() => {
    const raw = window.localStorage.getItem("ousl_saved_search");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed.query) setQuery(parsed.query);
        if (parsed.selectedCategories) setSelectedCategories(parsed.selectedCategories);
        if (parsed.location) setLocation(parsed.location);
        if (parsed.sortBy) setSortBy(parsed.sortBy);
      } catch {
        // Ignore malformed local preference
      }
    }
  }, []);

  // Fetch filtered results from backend when available (FR10)
  useEffect(() => {
    itemService
      .searchItems({
        query: query || undefined,
        categories: selectedCategories.length ? selectedCategories : undefined,
        location: location || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        sortBy,
      })
      .then((res) => {
        if (res.data?.length) setItems(res.data);
      })
      .catch(() => {
        // Fallback to client-side filtering on sample data
      });
  }, [query, selectedCategories, location, dateFrom, dateTo, sortBy]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  // Save current search profile locally (FR10, FR12)
  const handleSavePreferences = () => {
    window.localStorage.setItem(
      "ousl_saved_search",
      JSON.stringify({ query, selectedCategories, location, sortBy })
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleResetFilters = () => {
    setQuery("");
    setSelectedCategories([]);
    setLocation("");
    setDateFrom("");
    setDateTo("");
    setSortBy("date");
    window.localStorage.removeItem("ousl_saved_search");
  };

  const visibleItems = items
    .filter((item) => {
      if (
        query &&
        !`${item.description} ${item.category} ${item.location} ${item.trackingNumber}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ) {
        return false;
      }
      if (selectedCategories.length && !selectedCategories.includes(item.category)) {
        return false;
      }
      if (location && item.location !== location) return false;
      if (dateFrom && new Date(item.occurredAt) < new Date(dateFrom)) return false;
      if (dateTo && new Date(item.occurredAt) > new Date(dateTo)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "location") return a.location.localeCompare(b.location);
      return new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime();
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Browse Lost &amp; Found Items</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search across all OUSL campuses using keywords, categories, locations, and date ranges.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSavePreferences}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Bookmark className="h-3.5 w-3.5 text-[#0b3b6e]" />
            {savedNotice ? "Preferences Saved!" : "Save Search"}
          </button>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Search & Filter Panel (FR10, FR12) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search keywords, tracking ID, or description..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
            >
              <option value="">All Campus Locations</option>
              {OUSL_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "relevance" | "date" | "location")
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
            >
              <option value="date">Sort by: Most Recent</option>
              <option value="relevance">Sort by: Relevance</option>
              <option value="location">Sort by: Campus Location</option>
            </select>
          </div>
        </div>

        {/* Date Range & Multi-Category Pills */}
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Date Range:
          </span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ITEM_CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-[#0b3b6e] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item) => {
          const badge = ITEM_STATUS_LABELS[item.status] || {
            label: item.status,
            badgeClass: "bg-slate-100 text-slate-700",
          };

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#0b3b6e]/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    {item.trackingNumber}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.badgeClass}`}>
                    {badge.label}
                  </span>
                </div>

                <span className="mt-2 inline-block rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-[#0b3b6e]">
                  {item.category}
                </span>

                <p className="mt-2.5 line-clamp-2 text-sm font-medium text-slate-900">
                  {item.description}
                </p>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    {item.location}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    {new Date(item.occurredAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-3">
                <Link
                  href={`/items/${item.id}`}
                  className="flex-1 rounded-lg border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  View Details
                </Link>
                {item.type === "FOUND" && item.status === "ACTIVE" && (
                  <Link
                    href={`/claims/new?itemId=${item.id}`}
                    className="flex-1 rounded-lg bg-[#0b3b6e] py-2 text-center text-xs font-semibold text-white transition hover:bg-[#082b52]"
                  >
                    Claim Item
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}