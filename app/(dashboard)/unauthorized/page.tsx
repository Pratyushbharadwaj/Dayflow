import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="rounded-card border border-border bg-surface p-8 max-w-md w-full shadow-card flex flex-col items-center">
        <div className="h-12 w-12 rounded-full bg-status-danger/10 text-status-danger flex items-center justify-center mb-4 border border-status-danger/20">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-text-primary mb-2">
          Access Restricted
        </h2>
        <p className="text-xs text-text-secondary mb-6">
          You do not have administrative privileges to access this area of Dayflow. Please return to your employee workspace.
        </p>
        <Link href="/dashboard/employee" className="w-full">
          <Button variant="default" className="w-full gap-2">
            <ArrowLeft className="h-4 w-4" />
            Go to Employee Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
