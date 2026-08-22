"use client";

import React, { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUpAction, type AuthActionResult } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { AlertCircle, Eye, EyeOff, Lock, Mail, User, BadgeCheck, IdCard } from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<AuthActionResult | null, FormData>(
    signUpAction,
    null
  );
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"employee" | "hr">("employee");

  useEffect(() => {
    if (state?.success && state?.requiresVerification && state?.email) {
      router.push(`/verify-email?email=${encodeURIComponent(state.email)}`);
    }
  }, [state, router]);

  return (
    <Card className="border-border bg-surface shadow-card">
      <CardHeader className="space-y-1 pb-6">
        <CardTitle className="text-xl font-bold tracking-tight text-text-primary">
          Create Dayflow Account
        </CardTitle>
        <CardDescription>
          Register your employee or administrative profile to get started.
        </CardDescription>
      </CardHeader>

      <form action={formAction}>
        <CardContent className="space-y-4">
          {/* Error Message Alert */}
          {state?.error && (
            <div
              role="alert"
              className="rounded-input border border-status-danger/30 bg-status-danger-bg p-3 text-xs text-status-danger flex items-start gap-2 animate-in fade-in-50"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{state.error}</span>
            </div>
          )}

          {/* Employee ID Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="employeeId"
              className="text-xs font-medium text-text-secondary flex items-center gap-1.5"
            >
              <IdCard className="h-3.5 w-3.5" />
              Employee ID / Login ID
            </label>
            <Input
              id="employeeId"
              name="employeeId"
              type="text"
              required
              placeholder="e.g. OIJODO20260001"
              disabled={isPending}
            />
            {state?.fieldErrors?.employeeId && (
              <p className="text-xs text-status-danger mt-1">{state.fieldErrors.employeeId[0]}</p>
            )}
          </div>

          {/* Full Name Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="name"
              className="text-xs font-medium text-text-secondary flex items-center gap-1.5"
            >
              <User className="h-3.5 w-3.5" />
              Full Name
            </label>
            <Input
              id="name"
              name="name"
              type="text"
              required
              placeholder="e.g. Jane Doe"
              disabled={isPending}
            />
          </div>

          {/* Email Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="text-xs font-medium text-text-secondary flex items-center gap-1.5"
            >
              <Mail className="h-3.5 w-3.5" />
              Work Email Address
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="jane.doe@company.com"
              disabled={isPending}
            />
            {state?.fieldErrors?.email && (
              <p className="text-xs text-status-danger mt-1">{state.fieldErrors.email[0]}</p>
            )}
          </div>

          {/* Role Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
              <BadgeCheck className="h-3.5 w-3.5" />
              Account Role
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedRole("employee")}
                className={`flex flex-col items-center justify-center p-3 rounded-input border text-xs font-medium transition-all ${
                  selectedRole === "employee"
                    ? "border-brand bg-brand/10 text-text-primary shadow-subtle"
                    : "border-border bg-surface-elevated text-text-secondary hover:border-border-strong hover:text-text-primary"
                }`}
              >
                <span className="font-semibold">Employee</span>
                <span className="text-[10px] text-text-muted mt-0.5">Personal Workspace</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole("hr")}
                className={`flex flex-col items-center justify-center p-3 rounded-input border text-xs font-medium transition-all ${
                  selectedRole === "hr"
                    ? "border-brand bg-brand/10 text-text-primary shadow-subtle"
                    : "border-border bg-surface-elevated text-text-secondary hover:border-border-strong hover:text-text-primary"
                }`}
              >
                <span className="font-semibold">HR Officer / Admin</span>
                <span className="text-[10px] text-text-muted mt-0.5">Management Access</span>
              </button>
            </div>
            <input type="hidden" name="role" value={selectedRole} />
            {state?.fieldErrors?.role && (
              <p className="text-xs text-status-danger mt-1">{state.fieldErrors.role[0]}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="text-xs font-medium text-text-secondary flex items-center gap-1.5"
            >
              <Lock className="h-3.5 w-3.5" />
              Password
            </label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                placeholder="Min. 8 characters"
                disabled={isPending}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors p-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="text-[11px] text-text-muted">
              Must include at least 8 characters, uppercase, lowercase, and a number.
            </p>
            {state?.fieldErrors?.password && (
              <p className="text-xs text-status-danger mt-1">{state.fieldErrors.password[0]}</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-4 pt-2">
          <Button
            type="submit"
            disabled={isPending}
            className="w-full gap-2 font-semibold"
          >
            {isPending ? (
              <>
                <Spinner size="sm" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Register Account</span>
            )}
          </Button>

          <p className="text-center text-xs text-text-secondary">
            Already have an active account?{" "}
            <Link
              href="/sign-in"
              className="text-brand hover:text-brand-hover font-medium underline-offset-4 hover:underline"
            >
              Sign In
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
