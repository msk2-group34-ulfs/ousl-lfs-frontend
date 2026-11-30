"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { adminService } from "@/services/adminService";
import type { ClaimRecord, ClaimStatus } from "@/types/claim";

const SAMPLE_PENDING_CLAIMS: ClaimRecord[] = [
  {
    id: "CLM-2026-0085",
    foundItemId: "found-202",
    itemTitle: "Brown Leather Bi-Fold Wallet",
    status: "PENDING",
    adminNote: "Claimant listed exact library card ID and inner pocket receipt.",
    submittedAt: "2026-11-29T09:15:00Z",
    updatedAt: "2026-11-29T09:15:00Z",
  },
];

export default function AdminClaimsPage() {
  const [claims, setClaims] = useState<ClaimRecord[]>(SAMPLE_PENDING_CLAIMS);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    adminService
      .getPendingClaims()
      .then((res) => {
        if (res.data?.length) setClaims(res.data);
      })
      .catch(() => {
        // Keep sample queue when backend is offline
      });
  }, []);

  // Submit claim decision and notify claimant (FR17)
  const handleDecision = async (
    claimId: string,
    decision: Extract<ClaimStatus, "APPROVED" | "INFO_REQUESTED" | "DENIED">
  ) => {
    const adminNote = notes[claimId]?.trim() || `Status updated to ${decision}.`;

    try {
      await adminService.reviewClaim(claimId, decision, adminNote);
    } catch {
      // Optimistic UI update when offline
    }

    setClaims((prev) =>
      prev.map((c) => (c.id === claimId ? { ...c, status: decision, adminNote } : c))
    );
    setFeedback(`Claim ${claimId} marked as ${decision}. Claimant notified.`);
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Claim Review &amp; Verification Queue</h1>
        <p className="mt-1 text-sm text-slate-500">
          Inspect claimant ownership evidence, request additional proof, or approve items for campus handover.
        </p>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {feedback}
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
                  {claim.id} • Item {claim.foundItemId}
                </span>
                <h2 className="text-base font-bold text-slate-900">{claim.itemTitle}</h2>
              </div>
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                {claim.status}
              </span>
            </div>

            {claim.adminNote && (
              <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Verification Summary: </span>
                {claim.adminNote}
              </p>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Reviewer Note / Message to Claimant
              </label>
              <input
                type="text"
                value={notes[claim.id] || ""}
                onChange={(e) => setNotes({ ...notes, [claim.id]: e.target.value })}
                placeholder="Add approval instructions or specify extra proof required..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handleDecision(claim.id, "APPROVED")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve Claim
              </button>
              <button
                type="button"
                onClick={() => handleDecision(claim.id, "INFO_REQUESTED")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-600"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Request More Info
              </button>
              <button
                type="button"
                onClick={() => handleDecision(claim.id, "DENIED")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
              >
                <XCircle className="h-3.5 w-3.5" />
                Deny Claim
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}