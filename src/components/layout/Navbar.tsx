
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Bell, LogIn, Menu, UserCircle2, X } from "lucide-react";

import { ROUTES } from "@/constants/routes";
import { claimService } from "@/services/claimService";
import type { User } from "@/types/auth";
import ThemeToggle from "@/components/ThemeToggle";

interface NavbarProps {
  isAuthenticated?: boolean;
}

const PUBLIC_LINKS = [
  { label: "navbar.home", href: ROUTES.home },
  { label: "navbar.browseItems", href: ROUTES.items },
  { label: "navbar.reportLost", href: ROUTES.reportLost },
  { label: "navbar.submitFound", href: ROUTES.reportFound },
];

export function Navbar({ isAuthenticated: propAuth }: NavbarProps) {
  const { t, i18n: translation } = useTranslation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [hasToken, setHasToken] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Change application language and save preference
  const handleLanguageChange = (language: string) => {
    void translation.changeLanguage(language);
    localStorage.setItem("app-language", language);
  };

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      const token = window.localStorage.getItem("auth_token");
      const rawUser = window.localStorage.getItem("auth_user");

      if (!active) return;

      setHasToken(Boolean(token));

      if (rawUser) {
        try {
          setUser(JSON.parse(rawUser) as User);
        } catch {
          setUser(null);
        }
      }

      if (token) {
        try {
          const count = await claimService.getUnreadCount();
          if (active) setUnreadCount(count);
        } catch {
          // Ignore transient network errors
        }
      }
    };

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  const authed = propAuth ?? hasToken;

  const dashboardHref =
    user?.role === "ADMIN" || user?.role === "SYSTEM_ADMIN"
      ? ROUTES.adminInventory
      : ROUTES.dashboard;

  const currentLanguage =
    translation.resolvedLanguage || translation.language || "en";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo and Application Name */}
        <Link
          href={ROUTES.home}
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2.5"
        >
          <Image
            src="/images/ousl-logo.png"
            alt="OUSL Crest"
            width={34}
            height={34}
            className="h-8 w-auto object-contain sm:h-9"
            priority
          />

          <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
            OUSL Lost &amp; Found
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
          {PUBLIC_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-[#0b3b6e] dark:hover:text-blue-400"
            >
              {t(link.label)}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="flex items-center gap-2">

          {/* Language Selector */}
          <select
            aria-label={t("navbar.language")}
            value={currentLanguage}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm text-slate-700 outline-none transition focus:border-[#0b3b6e] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="en">English</option>
            <option value="si">සිංහල</option>
            <option value="ta">தமிழ்</option>
          </select>

          {authed ? (
            <>
              {/* Notifications */}
              <Link
                href={ROUTES.notificationSettings}
                aria-label={t("navbar.notifications")}
                className="relative rounded-full p-2 text-slate-600 transition hover:bg-slate-100 hover:text-[#0b3b6e] dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Bell className="h-5 w-5" />

                {unreadCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>

              {/* Dashboard */}
              <Link
                href={dashboardHref}
                className="hidden items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:flex"
              >
                <UserCircle2 className="h-5 w-5 text-[#0b3b6e]" />

                <span className="max-w-[130px] truncate">
                  {user?.fullName || t("navbar.dashboard")}
                </span>
              </Link>
            </>
          ) : (
            /* Login and Sign Up */
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href={ROUTES.login}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogIn className="h-4 w-4" />
                {t("navbar.login")}
              </Link>

              <Link
                href={ROUTES.register}
                className="rounded-lg bg-[#0b3b6e] px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#082b52]"
              >
                {t("navbar.signUp")}
              </Link>
            </div>
          )}

          {/* Dark / Light Mode Toggle */}
          <ThemeToggle />

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg dark:border-slate-700 dark:bg-slate-900 md:hidden">

          {/* Mobile Language Selector */}
          <div className="mb-3 px-3 py-2">
            <label
              htmlFor="mobile-language"
              className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              {t("navbar.language")}
            </label>

            <select
              id="mobile-language"
              value={currentLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="en">English</option>
              <option value="si">සිංහල</option>
              <option value="ta">தமிழ்</option>
            </select>
          </div>

          {/* Mobile Navigation Links */}
          <nav className="flex flex-col space-y-1">
            {PUBLIC_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#0b3b6e] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-blue-400"
              >
                {t(link.label)}
              </Link>
            ))}
          </nav>

          {/* Mobile Authentication Actions */}
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">

            {authed ? (
              <Link
                href={dashboardHref}
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 rounded-lg bg-[#0b3b6e] py-2.5 text-center text-sm font-semibold text-white"
              >
                {t("navbar.openDashboard")}
              </Link>
            ) : (
              <>
                <Link
                  href={ROUTES.login}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  {t("navbar.login")}
                </Link>

                <Link
                  href={ROUTES.register}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-[#0b3b6e] py-2.5 text-center text-sm font-semibold text-white"
                >
                  {t("navbar.signUp")}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
