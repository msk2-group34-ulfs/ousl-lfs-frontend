"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { ITEM_CATEGORIES, OUSL_LOCATIONS } from "@/constants/items";
import { ROUTES } from "@/constants/routes";
import { PhotoUploader } from "@/components/items/PhotoUploader";
import { itemService } from "@/services/itemService";
import type { ApiError } from "@/types/api";
import type { CustodyStatus } from "@/types/item";

export default function ReportFoundPage() {
  const [category, setCategory] = useState<string>(ITEM_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [foundLocation, setFoundLocation] = useState<string>(OUSL_LOCATIONS[0]);
  const [foundAt, setFoundAt] = useState("");
  const [custodyStatus, setCustodyStatus] = useState<CustodyStatus>("CAMPUS_OFFICE");
  const [holdingLocationDetails, setHoldingLocationDetails] = useState("");
  const [availabilityWindows, setAvailabilityWindows] = useState("");
  const [preferredContactMethod, setPreferredContactMethod] = useState<
    "EMAIL" | "PHONE" | "IN_APP"
  >("EMAIL");
  const [photos, setPhotos] = useState<File[]>([]);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Submit found item record with custody metadata and trigger match check (FR8, FR9)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (description.trim().length < 20) {
      setError("Please provide at least 20 characters describing the found item.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await itemService.reportFound({
        category,
        description: description.trim(),
        foundLocation,
        foundAt,
        custodyStatus,
        holdingLocationDetails: holdingLocationDetails.trim(),
        availabilityWindows: availabilityWindows.trim() || undefined,
        preferredContactMethod,
        photos,
      });
      setSubmittedCode(res.data.trackingNumber);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href={ROUTES.dashboard}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0b3b6e] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Submit a Found Item</h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Log an item you found on campus. The system will immediately check for potential owner matches.
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {submittedCode && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Found Item Logged Successfully!
            </div>
            <p className="mt-1">
              Reference ID: <span className="font-mono font-bold">{submittedCode}</span>. Potential owners will be notified automatically.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
              >
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Found Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                required
                value={foundAt}
                onChange={(e) => setFoundAt(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Where Was It Found? *
            </label>
            <select
              value={foundLocation}
              onChange={(e) => setFoundLocation(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
            >
              {OUSL_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Item Description (min 20 chars) *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe general appearance without revealing secret verification details..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Custody Details (FR9) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-700">
              Current Custody &amp; Handover Details (FR9)
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Possession Status *
                </label>
                <select
                  value={custodyStatus}
                  onChange={(e) => setCustodyStatus(e.target.value as CustodyStatus)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0b3b6e] focus:outline-none"
                >
                  <option value="CAMPUS_OFFICE">Handed Over to Security / Office</option>
                  <option value="SELF_HELD">Currently Held by Finder</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Preferred Contact Method *
                </label>
                <select
                  value={preferredContactMethod}
                  onChange={(e) =>
                    setPreferredContactMethod(
                      e.target.value as "EMAIL" | "PHONE" | "IN_APP"
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0b3b6e] focus:outline-none"
                >
                  <option value="EMAIL">University Email</option>
                  <option value="IN_APP">In-App Notification</option>
                  <option value="PHONE">Phone Call / SMS</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Specific Holding Location *
              </label>
              <input
                type="text"
                required
                value={holdingLocationDetails}
                onChange={(e) => setHoldingLocationDetails(e.target.value)}
                placeholder="e.g., Main Gate Security Desk or Library Circulation Counter"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0b3b6e] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Availability Windows (Optional)
              </label>
              <input
                type="text"
                value={availabilityWindows}
                onChange={(e) => setAvailabilityWindows(e.target.value)}
                placeholder="e.g., Weekdays 9:00 AM – 4:00 PM"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0b3b6e] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Item Photos (Optional, up to 3)
            </label>
            <PhotoUploader files={photos} onChange={setPhotos} />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#0b3b6e] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#082b52] disabled:opacity-60"
          >
            {isSubmitting ? "Submitting Found Item..." : "Submit Found Item"}
          </button>
        </form>
      </div>
    </div>
  );
}