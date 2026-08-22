import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Shield, Layers, Calendar, Clock, Banknote, LogIn, UserPlus } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background flex flex-col justify-between p-6 md:p-12">
      {/* Top Header */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-card bg-brand flex items-center justify-center text-white shadow-subtle">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-base font-bold text-text-primary tracking-tight">Dayflow</span>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/sign-in">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button variant="default" size="sm" className="gap-1.5 text-xs">
              <UserPlus className="h-3.5 w-3.5" />
              <span>Sign Up</span>
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Hero & Features */}
      <div className="max-w-4xl w-full mx-auto space-y-8 my-8">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-badge bg-brand/10 border border-brand/20 text-brand text-xs font-medium">
            <Layers className="h-3.5 w-3.5" />
            Dayflow HRMS • Authentication Active
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-text-primary">
            Every workday, <span className="text-brand">perfectly aligned.</span>
          </h1>
          <p className="text-text-secondary text-sm md:text-base max-w-xl mx-auto">
            A modular Human Resource Management System built for seamless employee experiences, transparent workflows, and robust administration.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/sign-in">
              <Button variant="default" className="gap-2 px-6">
                <LogIn className="h-4 w-4" />
                <span>Access Dashboard</span>
              </Button>
            </Link>
            <Link href="/sign-up">
              <Button variant="secondary" className="gap-2 px-6">
                <UserPlus className="h-4 w-4" />
                <span>Register Account</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Foundation Status Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Shield className="h-5 w-5 text-brand" />
                <Badge variant="success" dot>Auth Active</Badge>
              </div>
              <CardTitle className="mt-3">Role-Based Auth</CardTitle>
              <CardDescription>
                Server-side authentication with strict employee and HR/admin segregation.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-text-secondary">
              <div className="flex items-center gap-1.5 text-status-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Server-guarded sessions</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Clock className="h-5 w-5 text-status-info" />
                <Badge variant="info" dot>Foundation</Badge>
              </div>
              <CardTitle className="mt-3">Attendance & Time-Off</CardTitle>
              <CardDescription>
                Check-in/out tracking with attendance-to-payable-day computation.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-text-secondary">
              <div className="flex items-center gap-1.5 text-status-info">
                <Calendar className="h-3.5 w-3.5" />
                <span>Deterministic day records</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Banknote className="h-5 w-5 text-status-warning" />
                <Badge variant="warning" dot>Rules Locked</Badge>
              </div>
              <CardTitle className="mt-3">Salary & Payroll</CardTitle>
              <CardDescription>
                Configurable components with strict wage invariant validations.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-text-secondary">
              <div className="flex items-center gap-1.5 text-status-warning">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Formula verification locked</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Phase Verification Badge Footer */}
        <div className="rounded-card border border-border bg-surface-elevated p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-secondary">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-status-success animate-pulse" />
            <span>Phase 1 Authentication & Role Security active</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-text-muted">Supabase SSR</span>
            <span className="text-border">|</span>
            <span className="text-text-muted">Middleware Protected Routes</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto text-center text-xs text-text-muted py-4">
        © {new Date().getFullYear()} Dayflow HRMS. Every workday, perfectly aligned.
      </footer>
    </main>
  );
}
