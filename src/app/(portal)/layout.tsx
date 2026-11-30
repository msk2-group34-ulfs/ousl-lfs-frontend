"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  FilePlus2,
  PackageCheck,
  Sparkles,
  ClipboardCheck,
  Bell,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { authService } from "@/services/authService";

const PORTAL_NAV = [
  { label: "Dashboard", href: ROUTES.dashboard, icon: LayoutDashboard },
  { label: "Browse Items", href: ROUTES.items, icon: Search },
  { label: "Report Lost", href: ROUTES.reportLost, icon: FilePlus2 },
  { label: "Report Found", href: ROUTES.reportFound, icon: PackageCheck },
  { label: "Matches", href: ROUTES.matches, icon: Sparkles },
  { label: "My Claims", href: ROUTES.claims, icon: ClipboardCheck },
];

// Desktop nav links isolated inside Suspense for Next.js Cache Components
function DesktopPortalNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {PORTAL_NAV.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
              isActive
                ? "bg-[#0b3b6e] text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

// Mobile drawer links isolated inside Suspense
function MobilePortalNav({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="grid grid-cols-1 gap-1 sm:grid-cols-2">
      {PORTAL_NAV.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? "bg-[#0b3b6e] text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

// Responsive authenticated portal shell with mobile drawer and FR4 logout
export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // Proceed with client token cleanup even if token already expired
    } finally {
      window.localStorage.removeItem("auth_token");
      window.localStorage.removeItem("auth_user");
      router.push(ROUTES.login);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href={ROUTES.dashboard}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5"
          >
            <Image
              src="/images/ousl-logo.png"
              alt="OUSL Crest"
              width={32}
              height={32}
              className="h-8 w-auto object-contain"
            />
            <span className="text-sm font-bold text-slate-900 sm:text-base">
              OUSL Lost &amp; Found
            </span>
          </Link>

          <Suspense fallback={<div className="hidden h-8 w-96 lg:block" />}>
            <DesktopPortalNav />
          </Suspense>

          <div className="flex items-center gap-2">
            <Link
              href={ROUTES.notificationSettings}
              title="Notification Preferences (FR22)"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 hover:text-[#0b3b6e]"
            >
              <Bell className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="hidden items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 sm:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle portal menu"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
            <Suspense fallback={null}>
              <MobilePortalNav onNavigate={() => setMobileOpen(false)} />
            </Suspense>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <Link
                href={ROUTES.notificationSettings}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
              >
                <Bell className="h-3.5 w-3.5 text-[#0b3b6e]" />
                Notification Settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}