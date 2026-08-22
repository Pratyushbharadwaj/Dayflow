"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { adminCreateEmployeeAction, ProvisionedEmployeeResult } from "@/lib/employee/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  Plus,
  UserPlus,
  CheckCircle2,
  Copy,
  Check,
  X,
  AlertCircle,
  Mail,
  User,
  Building,
  Briefcase,
  Shield,
  Phone,
  KeyRound,
} from "lucide-react";

export function AddEmployeeDialog() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [provisionedData, setProvisionedData] = useState<ProvisionedEmployeeResult | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "Engineering",
    jobPosition: "Software Engineer",
    role: "employee" as "employee" | "hr" | "admin",
    phone: "",
    password: "",
  });

  const handleOpen = () => {
    setIsOpen(true);
    setErrorMessage(null);
    setProvisionedData(null);
    setFormData({
      name: "",
      email: "",
      department: "Engineering",
      jobPosition: "Software Engineer",
      role: "employee",
      phone: "",
      password: "",
    });
  };

  const handleClose = () => {
    setIsOpen(false);
    if (provisionedData) {
      router.refresh();
    }
  };

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard fallback
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await adminCreateEmployeeAction(formData);
      if (!res.success) {
        setErrorMessage(res.error || "Failed to provision employee.");
        setIsSubmitting(false);
        return;
      }

      if (res.data) {
        setProvisionedData(res.data);
      }
    } catch {
      setErrorMessage("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Button onClick={handleOpen} size="sm" className="gap-2 shadow-subtle font-semibold">
        <Plus className="h-4 w-4" />
        <span>Add Employee</span>
      </Button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-employee-title"
        >
          <div className="relative w-full max-w-lg rounded-card border border-border bg-surface shadow-modal overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-border bg-surface-elevated">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-button bg-brand/10 text-brand">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h3 id="add-employee-title" className="text-base font-bold text-text-primary">
                    {provisionedData ? "Employee Provisioned" : "Onboard New Employee"}
                  </h3>
                  <p className="text-xs text-text-muted">
                    {provisionedData
                      ? "Account credentials generated in Supabase."
                      : "Create employee record and generate credentials."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-button text-text-muted hover:text-text-primary hover:bg-surface transition-colors"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5">
              {provisionedData ? (
                /* Success View with Credentials */
                <div className="space-y-4">
                  <div className="p-3.5 rounded-input bg-status-success-bg border border-status-success/30 flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-status-success shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-status-success">
                        Employee Successfully Created & Provisioned
                      </p>
                      <p className="text-xs text-text-secondary mt-0.5">
                        {provisionedData.employee.name} ({provisionedData.employee.department}) is now active in the directory.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-text-secondary">
                      Generated Employee Credentials:
                    </p>

                    {/* Login ID */}
                    <div className="p-3 rounded-input bg-surface-elevated border border-border flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] text-text-muted uppercase font-semibold">Login ID</span>
                        <p className="font-mono font-bold text-sm text-brand">{provisionedData.credentials.loginId}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(provisionedData.credentials.loginId, "loginId")}
                        className="h-8 gap-1 text-xs"
                      >
                        {copiedField === "loginId" ? <Check className="h-3.5 w-3.5 text-status-success" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedField === "loginId" ? "Copied" : "Copy"}</span>
                      </Button>
                    </div>

                    {/* Email */}
                    <div className="p-3 rounded-input bg-surface-elevated border border-border flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] text-text-muted uppercase font-semibold">Work Email</span>
                        <p className="font-medium text-xs text-text-primary">{provisionedData.credentials.email}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(provisionedData.credentials.email, "email")}
                        className="h-8 gap-1 text-xs"
                      >
                        {copiedField === "email" ? <Check className="h-3.5 w-3.5 text-status-success" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedField === "email" ? "Copied" : "Copy"}</span>
                      </Button>
                    </div>

                    {/* Temporary Password */}
                    <div className="p-3 rounded-input bg-surface-elevated border border-border flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] text-text-muted uppercase font-semibold">Temporary Password</span>
                        <p className="font-mono font-bold text-sm text-status-warning">{provisionedData.credentials.temporaryPassword}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(provisionedData.credentials.temporaryPassword, "password")}
                        className="h-8 gap-1 text-xs"
                      >
                        {copiedField === "password" ? <Check className="h-3.5 w-3.5 text-status-success" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedField === "password" ? "Copied" : "Copy"}</span>
                      </Button>
                    </div>
                  </div>

                  <p className="text-[11px] text-text-muted">
                    The employee can immediately sign in using either their <strong>Login ID</strong> or <strong>Work Email</strong>.
                  </p>

                  <div className="pt-2 flex justify-end">
                    <Button onClick={handleClose} className="w-full font-semibold">
                      Done & Refresh Directory
                    </Button>
                  </div>
                </div>
              ) : (
                /* Form View */
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  {errorMessage && (
                    <div className="p-3 rounded-input bg-status-danger-bg border border-status-danger/30 text-xs text-status-danger flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-text-secondary flex items-center gap-1">
                        <User className="h-3 w-3" /> Full Name *
                      </label>
                      <Input
                        required
                        placeholder="e.g. Alex Taylor"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        disabled={isSubmitting}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-text-secondary flex items-center gap-1">
                        <Mail className="h-3 w-3" /> Work Email *
                      </label>
                      <Input
                        type="email"
                        required
                        placeholder="alex.taylor@company.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* Department & Job Position */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-text-secondary flex items-center gap-1">
                        <Building className="h-3 w-3" /> Department *
                      </label>
                      <select
                        className="w-full h-10 px-3 rounded-input bg-surface-elevated border border-border text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-brand"
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        disabled={isSubmitting}
                      >
                        <option value="Engineering">Engineering</option>
                        <option value="Human Resources">Human Resources</option>
                        <option value="Product & Design">Product & Design</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Finance & Accounting">Finance & Accounting</option>
                        <option value="Operations">Operations</option>
                        <option value="Sales">Sales</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-text-secondary flex items-center gap-1">
                        <Briefcase className="h-3 w-3" /> Job Position *
                      </label>
                      <Input
                        required
                        placeholder="e.g. Frontend Engineer"
                        value={formData.jobPosition}
                        onChange={(e) => setFormData({ ...formData, jobPosition: e.target.value })}
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* Role & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-text-secondary flex items-center gap-1">
                        <Shield className="h-3 w-3" /> Role *
                      </label>
                      <select
                        className="w-full h-10 px-3 rounded-input bg-surface-elevated border border-border text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-brand"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value as "employee" | "hr" | "admin" })}
                        disabled={isSubmitting}
                      >
                        <option value="employee">Employee (Standard Access)</option>
                        <option value="hr">HR Officer (Management Access)</option>
                        <option value="admin">Administrator (Full Access)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-text-secondary flex items-center gap-1">
                        <Phone className="h-3 w-3" /> Phone Number
                      </label>
                      <Input
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* Optional Custom Password */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-text-secondary flex items-center gap-1">
                      <KeyRound className="h-3 w-3" /> Custom Password (Optional)
                    </label>
                    <Input
                      type="password"
                      placeholder="Leave blank to auto-generate secure temporary password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                    <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting} className="gap-2 font-semibold">
                      {isSubmitting ? (
                        <>
                          <Spinner size="sm" />
                          <span>Provisioning...</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-4 w-4" />
                          <span>Provision Employee</span>
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
