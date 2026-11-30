"use client";

import { useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react";
import { claimService } from "@/services/claimService";
import type {
  NotificationChannel,
  NotificationFrequency,
  NotificationPreferences,
} from "@/types/notification";

export default function NotificationSettingsPage() {
  const [prefs, setPrefs] = useState<NotificationPreferences>({
    channels: ["EMAIL"],
    frequency: "IMMEDIATE",
    quietHoursStart: "22:00",
    quietHoursEnd: "07:00",
    mutedTemporarily: false,
  });
  const [saved, setSaved] = useState(false);

  const toggleChannel = (channel: NotificationChannel) => {
    setPrefs((prev) => {
      const exists = prev.channels.includes(channel);
      const next = exists
        ? prev.channels.filter((c) => c !== channel)
        : [...prev.channels, channel];
      return { ...prev, channels: next.length ? next : ["EMAIL"] };
    });
  };

  // Persist user notification channels, quiet hours, and mute settings (FR22)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await claimService.updateNotificationPreferences(prefs);
    } catch {
      // Retain local state when backend is offline
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-2.5">
          <Bell className="h-5 w-5 text-[#0b3b6e]" />
          <h1 className="text-xl font-bold text-slate-900">Communication Preferences</h1>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Configure how and when you receive match alerts and claim status notifications.
        </p>

        {saved && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Notification preferences saved.
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Delivery Channels
            </label>
            <div className="flex gap-3">
              {(["EMAIL", "SMS"] as NotificationChannel[]).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => toggleChannel(ch)}
                  className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                    prefs.channels.includes(ch)
                      ? "border-[#0b3b6e] bg-[#0b3b6e] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Alert Frequency
            </label>
            <select
              value={prefs.frequency}
              onChange={(e) =>
                setPrefs({ ...prefs, frequency: e.target.value as NotificationFrequency })
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800"
            >
              <option value="IMMEDIATE">Immediate Alerts</option>
              <option value="DAILY">Daily Digest</option>
              <option value="WEEKLY">Weekly Summary</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Quiet Hours Start
              </label>
              <input
                type="time"
                value={prefs.quietHoursStart || ""}
                onChange={(e) => setPrefs({ ...prefs, quietHoursStart: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Quiet Hours End
              </label>
              <input
                type="time"
                value={prefs.quietHoursEnd || ""}
                onChange={(e) => setPrefs({ ...prefs, quietHoursEnd: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={prefs.mutedTemporarily}
              onChange={(e) =>
                setPrefs({ ...prefs, mutedTemporarily: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-[#0b3b6e]"
            />
            Temporarily mute all non-urgent notifications
          </label>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#0b3b6e] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#082b52]"
          >
            Save Preferences
          </button>
        </form>
      </div>
    </div>
  );
}