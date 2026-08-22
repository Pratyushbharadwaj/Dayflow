import React from "react";
import Link from "next/link";
import { ShieldCheck, Layers } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Brand Bar */}
      <header className="w-full max-w-7xl mx-auto flex items-center justify-between py-2">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="h-9 w-9 rounded-card bg-brand flex items-center justify-center text-white shadow-subtle group-hover:bg-brand-hover transition-colors">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold text-text-primary tracking-tight">Dayflow</span>
            <span className="hidden sm:inline text-xs text-text-secondary ml-2 font-normal">HRMS</span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 text-xs text-text-secondary">
          <ShieldCheck className="h-4 w-4 text-status-success" />
          <span>Encrypted Session</span>
        </div>
      </header>

      {/* Main Centered Form Container */}
      <main className="w-full flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-md">
          {children}
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="w-full max-w-7xl mx-auto text-center py-4 text-xs text-text-muted">
        <p>© {new Date().getFullYear()} Dayflow HRMS. Every workday, perfectly aligned.</p>
      </footer>
    </div>
  );
}
