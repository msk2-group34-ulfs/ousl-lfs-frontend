"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, UserCheck, AlertCircle } from "lucide-react";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { ROUTES } from "@/constants/routes";
import { authService } from "@/services/authService";
import type { ApiError } from "@/types/api";
import type { UserRole } from "@/types/auth";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("STUDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLocked = failedAttempts >= 5;

  // Authenticate user and route to role-appropriate dashboard (FR2)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await authService.login({ email: email.trim(), password });
      const { accessToken, user } = response.data;

      window.localStorage.setItem("auth_token", accessToken);
      window.localStorage.setItem("auth_user", JSON.stringify(user));

      if (user.role === "ADMIN" || user.role === "SYSTEM_ADMIN") {
        router.push(ROUTES.adminInventory);
      } else {
        router.push(ROUTES.dashboard);
      }
    } catch (err) {
      const apiErr = err as ApiError;
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);

      if (nextAttempts >= 5) {
        setErrorMessage(
          "Account locked after 5 consecutive failed attempts. Use password recovery to unlock."
        );
      } else {
        setErrorMessage(
          `${apiErr.message} (${5 - nextAttempts} attempts remaining)`
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Welcome Back"
      subtitle="Please login to access your account."
      heroTitle="Your Trusted Companion"
      heroSubtitle="The official platform for reuniting lost items with their owners at The Open University of Sri Lanka."
    >
      {errorMessage && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* User Role Selection */}
        <div>
          <label className="sr-only" htmlFor="role">
            Select User Role
          </label>
          <div className="relative">
            <UserCheck className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
            >
              <option value="STUDENT">Student</option>
              <option value="STAFF">Academic / Administrative Staff</option>
              <option value="ADMIN">Campus Security / Admin</option>
              <option value="SYSTEM_ADMIN">System Administrator</option>
            </select>
          </div>
        </div>

        {/* Email / Username */}
        <div>
          <label className="sr-only" htmlFor="email">
            University Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="email"
              type="email"
              required
              disabled={isLocked}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="University Email (e.g., s12345678@ousl.lk)"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b3b6e] focus:bg-white focus:outline-none disabled:opacity-60"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="sr-only" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="password"
              type="password"
              required
              disabled={isLocked}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b3b6e] focus:bg-white focus:outline-none disabled:opacity-60"
            />
          </div>
          <div className="mt-1.5 text-right">
            <Link
              href={ROUTES.forgotPassword}
              className="text-xs font-medium text-[#0b3b6e] hover:underline"
            >
              Forgot your password?
            </Link>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || isLocked}
          className="w-full rounded-lg bg-[#0b3b6e] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#082b52] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Login"}
        </button>

        {/* Divider & Google SSO Placeholder */}
        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 text-[11px] font-medium uppercase text-slate-400">
            or
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <button
          type="button"
          onClick={() =>
            setErrorMessage("Google OAuth endpoint will be linked once backend SSO is active.")
          }
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <span className="font-bold text-[#0b3b6e]">G</span>
          Login with Google
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        Don&apos;t have an account?{" "}
        <Link href={ROUTES.register} className="font-semibold text-[#0b3b6e] hover:underline">
          Sign Up
        </Link>
      </p>
    </AuthSplitLayout>
  );
}