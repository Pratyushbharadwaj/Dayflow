"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { resendVerificationEmailAction } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { MailCheck, ArrowLeft, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [isResending, setIsResending] = useState(false);
  const [resendStatus, setResendStatus] = useState<{ success: boolean; message: string } | null>(null);

  const handleResend = async () => {
    if (!email) return;
    setIsResending(true);
    setResendStatus(null);
    try {
      const result = await resendVerificationEmailAction(email);
      setResendStatus(result);
    } catch {
      setResendStatus({
        success: false,
        message: "Failed to resend verification email. Please try again later.",
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Card className="border-border bg-surface shadow-card text-center">
      <CardHeader className="space-y-3 pb-4 flex flex-col items-center">
        <div className="h-12 w-12 rounded-full bg-brand/10 text-brand flex items-center justify-center border border-brand/20">
          <MailCheck className="h-6 w-6" />
        </div>
        <CardTitle className="text-xl font-bold tracking-tight text-text-primary">
          Verify Your Email
        </CardTitle>
        <CardDescription className="max-w-xs mx-auto">
          We sent a verification link to{" "}
          <span className="font-semibold text-text-primary">{email || "your email address"}</span>.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4 text-xs text-text-secondary">
        <p>
          Please check your inbox and click the verification link to activate your Dayflow account.
        </p>

        {resendStatus && (
          <div
            role="status"
            className={`rounded-input p-3 flex items-start gap-2 text-left ${
              resendStatus.success
                ? "border border-status-success/30 bg-status-success-bg text-status-success"
                : "border border-status-danger/30 bg-status-danger-bg text-status-danger"
            }`}
          >
            {resendStatus.success ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span>{resendStatus.message}</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-3 pt-2">
        {email && (
          <Button
            type="button"
            variant="outline"
            onClick={handleResend}
            disabled={isResending}
            className="w-full gap-2 text-xs"
          >
            {isResending ? (
              <>
                <Spinner size="sm" />
                <span>Resending...</span>
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Resend verification email</span>
              </>
            )}
          </Button>
        )}

        <Link href="/sign-in" className="w-full">
          <Button variant="ghost" className="w-full gap-2 text-xs">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
