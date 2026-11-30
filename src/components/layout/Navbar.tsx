"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bell, LogIn, Menu, UserCircle2, X } from "lucide-react";
import { ROUTES } from "@/constants/routes";

interface NavbarProps {
  isAuthenticated?: boolean;
}

const PUBLIC_LINKS = [
  { label: "Home", href: ROUTES.home },
  { label: "Browse Items", href: ROUTES.items },
  { label: "Report Lost Item", href: ROUTES.reportLost },
  { label: "Submit Found Item", href: ROUTES.reportFound },
];

// Responsive top navigation bar with mobile drawer support
export function Navbar({ isAuthenticated = false }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Title */}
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
          <span className="text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
            OUSL Lost &amp; Found
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          {PUBLIC_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-[#0b3b6e]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Right Actions + Mobile Menu Button */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Link
                href={ROUTES.matches}
                aria-label="Notifications"
                className="relative rounded-full p-2 text-slate-600 transition hover:bg-slate-100 hover:text-[#0b3b6e]"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#d4af37]" />
              </Link>
              <Link
                href={ROUTES.dashboard}
                className="hidden items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:flex"
              >
                <UserCircle2 className="h-5 w-5 text-[#0b3b6e]" />
                <span>Dashboard</span>
              </Link>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href={ROUTES.login}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <LogIn className="h-4 w-4" />
                Login
              </Link>
              <Link
                href={ROUTES.register}
                className="rounded-lg bg-[#0b3b6e] px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#082b52]"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          <nav className="flex flex-col space-y-1">
            {PUBLIC_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#0b3b6e]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <Link
                href={ROUTES.dashboard}
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 rounded-lg bg-[#0b3b6e] py-2.5 text-center text-sm font-semibold text-white"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href={ROUTES.login}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-700"
                >
                  Login
                </Link>
                <Link
                  href={ROUTES.register}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-[#0b3b6e] py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}