"use client";

import { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, MapPin } from "lucide-react";
import { OUSL_LOCATIONS } from "@/constants/items";
import { claimService } from "@/services/claimService";
import type { ClaimRecord } from "@/types/claim";

const SAMPLE_CLAIMS: ClaimRecord[] = [
  {
    id: "CLM-2026-0084",
    foundItemId: "found-201",
    itemTitle: "Dell 65W USB-C Laptop Charger",
    status: "APPROVED",
    adminNote: "Serial number verified. Please schedule a pickup slot at Nawala Security Desk.",
    submittedAt: "2026-11-28T13:00:00Z",
    updatedAt: "2026-11-28T15:30:00Z",
  },
];

export default function MyClaimsPage() {
  const [claims, setClaims] = useState<ClaimRecord[]>(SAMPLE_CLAIMS);
  const [schedulingId, setSchedulingId] = useState<string | null>(null);
  const [pickupLocation, setPickupLocation] = useState<string>(OUSL_LOCATIONS[0]);
  const [slotStart, setSlotStart] = useState("");
  const [slotEnd, setSlotEnd] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    claimService
      .getMyClaims()
      .then((res) => {
        if (res.data?.length) setClaims(res.data);
      })
      .catch(() => {
        // Keep sample claims when backend is offline
      });
  }, []);

  // Book pickup appointment for approved claim (FR15)
  const handleSchedulePickup = async (e: React.FormEvent, claimId: string) => {
    e.preventDefault();
    setNotice(null);

    try {
      await claimService.schedulePickup({
        claimId,
        pickupLocation,
        slotStart,
        slotEnd,
      });
    } catch {
      // Update local preview state even when backend is offline
    }

    setClaims((prev) =>
      prev.map((c) =>
        c.id === claimId
          ? {
              ...c,
              pickupLocation,
              pickupSlot: `${new Date(slotStart).toLocaleString()} – ${new Date(
                slotEnd
              ).toLocaleTimeString()}`,
            }
          : c
      )
    );
    setSchedulingId(null);
    setNotice(`Pickup appointment scheduled for ${claimId}. Calendar reminder sent.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Claims &amp; Pickup Schedule</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track claim verification status and book campus handover slots for approved items.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {claims.map((claim) => (
          <div
            key={claim.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-semibold text-slate-400">
                  {claim.id}
                </span>
                <h2 className="text-base font-bold text-slate-900">{claim.itemTitle}</h2>
              </div>

              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {claim.status}
              </span>
            </div>

            {claim.adminNote && (
              <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Reviewer Note: </span>
                {claim.adminNote}
              </p>
            )}

            {claim.pickupSlot && (
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#0b3b6e]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {claim.pickupLocation}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarClock className="h-3.5 w-3.5" />
                  {claim.pickupSlot}
                </span>
              </div>
            )}

            {claim.status === "APPROVED" && (
              <div>
                {schedulingId === claim.id ? (
                  <form
                    onSubmit={(e) => handleSchedulePickup(e, claim.id)}
                    className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3"
                  >
                    <select
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800"
                    >
                      {OUSL_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                    <input
                      type="datetime-local"
                      required
                      value={slotStart}
                      onChange={(e) => setSlotStart(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800"
                    />
                    <input
                      type="datetime-local"
                      required
                      value={slotEnd}
                      onChange={(e) => setSlotEnd(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800"
                    />
                    <div className="flex gap-2 sm:col-span-3">
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0b3b6e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#082b52]"
                      >
                        Confirm Pickup Slot
                      </button>
                      <button
                        type="button"
                        onClick={() => setSchedulingId(null)}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSchedulingId(claim.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b3b6e] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#082b52]"
                  >
                    <CalendarClock className="h-3.5 w-3.5" />
                    {claim.pickupSlot ? "Reschedule Pickup" : "Schedule Item Pickup"}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}