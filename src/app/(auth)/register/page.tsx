"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Mail, Lock, IdCard, AlertCircle, CheckCircle2 } from "lucide-react";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { ROUTES } from "@/constants/routes";
import { authService } from "@/services/authService";
import { isValidUniversityEmail, validatePasswordStrength } from "@/utils/validators";
import type { ApiError } from "@/types/api";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [universityId, setUniversityId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordCheck = validatePasswordStrength(password);

  // Validate university domain and password policy before registration (FR1)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!isValidUniversityEmail(email)) {
      setErrorMessage("Please use a valid OUSL university email (@ousl.lk or @ou.ac.lk).");
      return;
    }

    if (!passwordCheck.isValid) {
      setErrorMessage(`Password must include: ${passwordCheck.errors.join(", ")}.`);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        universityId: universityId.trim(),
        password,
      });
      setSuccessMessage(
        "Account created! Please check your university email within 5 minutes to verify your account."
      );
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMessage(apiErr.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Create Account"
      subtitle="Please fill in the details to create your account."
      heroTitle="Join Our Community"
      heroSubtitle="Create your account today and start connecting lost items with their rightful owners at OUSL."
    >
      {errorMessage && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Full Name */}
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Student / Staff ID */}
        <div className="relative">
          <IdCard className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            required
            value={universityId}
            onChange={(e) => setUniversityId(e.target.value)}
            placeholder="Student / Staff ID (e.g., s12345678)"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
          />
        </div>

        {/* University Email */}
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="University Email (@ousl.lk / @ou.ac.lk)"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Password */}
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 8 chars, mixed case, number, symbol)"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Confirm Password */}
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm Password"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b3b6e] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-[#0b3b6e] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#082b52] disabled:opacity-60"
        >
          {isSubmitting ? "Creating Account..." : "Sign Up"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-500">
        Already have an account?{" "}
        <Link href={ROUTES.login} className="font-semibold text-[#0b3b6e] hover:underline">
          Login
        </Link>
      </p>
    </AuthSplitLayout>
  );
}