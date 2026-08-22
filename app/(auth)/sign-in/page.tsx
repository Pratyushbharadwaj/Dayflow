"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { signInAction, type AuthActionResult } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { AlertCircle, Eye, EyeOff, Lock, Mail, ArrowRight } from "lucide-react";

export default function SignInPage() {
  const [state, formAction, isPending] = useActionState<AuthActionResult | null, FormData>(
    signInAction,
    null
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Card className="border-border bg-surface shadow-card">
      <CardHeader className="space-y-1 pb-6">
        <CardTitle className="text-xl font-bold tracking-tight text-text-primary">
          Sign in to Dayflow
        </CardTitle>
        <CardDescription>
          Enter your credentials to access your personalized HR workspace.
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

          {/* Email or Login ID Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="text-xs font-medium text-text-secondary flex items-center gap-1.5"
            >
              <Mail className="h-3.5 w-3.5" />
              Work Email or Login ID
            </label>
            <Input
              id="email"
              name="email"
              type="text"
              autoComplete="username"
              required
              placeholder="name@company.com or OIEMP20260001"
              disabled={isPending}
            />
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-medium text-text-secondary flex items-center gap-1.5"
              >
                <Lock className="h-3.5 w-3.5" />
                Password
              </label>
            </div>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="••••••••"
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
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>

          <p className="text-center text-xs text-text-secondary">
            Need to register a new profile?{" "}
            <Link
              href="/sign-up"
              className="text-brand hover:text-brand-hover font-medium underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
