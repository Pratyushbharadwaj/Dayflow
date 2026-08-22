"use client";

import * as React from "react";
import { Employee, BankDetails } from "@/types";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminUpdateEmployeeAction } from "@/lib/employee/actions";
import { ShieldCheck, AlertCircle, Loader2 } from "lucide-react";

interface AdminEditEmployeeDialogProps {
  employee: Employee;
  bankDetails?: BankDetails | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (updated: Employee) => void;
}

export function AdminEditEmployeeDialog({
  employee,
  bankDetails,
  open,
  onOpenChange,
  onSuccess,
}: AdminEditEmployeeDialogProps) {
  // Core Info State
  const [name, setName] = React.useState(employee.name || "");
  const [phone, setPhone] = React.useState(employee.phone || "");
  const [personalEmail, setPersonalEmail] = React.useState(employee.personalEmail || "");
  const [department, setDepartment] = React.useState(employee.department || "");
  const [jobPosition, setJobPosition] = React.useState(employee.jobPosition || "");
  const [manager, setManager] = React.useState(employee.manager || "");
  const [company, setCompany] = React.useState(employee.company || "");
  const [location, setLocation] = React.useState(employee.location || "");
  const [dateOfJoining, setDateOfJoining] = React.useState(employee.dateOfJoining || "");
  const [dateOfBirth, setDateOfBirth] = React.useState(employee.dateOfBirth || "");
  const [address, setAddress] = React.useState(employee.address || "");
  const [gender, setGender] = React.useState(employee.gender || "");
  const [nationality, setNationality] = React.useState(employee.nationality || "");
  const [maritalStatus, setMaritalStatus] = React.useState(employee.maritalStatus || "");

  // Statutory Info
  const [panNumber, setPanNumber] = React.useState(employee.panNumber || "");
  const [uanNumber, setUanNumber] = React.useState(employee.uanNumber || "");
  const [employeeCode, setEmployeeCode] = React.useState(employee.employeeCode || "");
  const [skillsStr, setSkillsStr] = React.useState((employee.skills || []).join(", "));
  const [certificationsStr, setCertificationsStr] = React.useState((employee.certifications || []).join(", "));

  // Bank Info State
  const [bankName, setBankName] = React.useState(bankDetails?.bankName || "");
  const [accountNumber, setAccountNumber] = React.useState(bankDetails?.accountNumber || "");
  const [ifscCode, setIfscCode] = React.useState(bankDetails?.ifscCode || "");

  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});

  React.useEffect(() => {
    if (open) {
      setName(employee.name || "");
      setPhone(employee.phone || "");
      setPersonalEmail(employee.personalEmail || "");
      setDepartment(employee.department || "");
      setJobPosition(employee.jobPosition || "");
      setManager(employee.manager || "");
      setCompany(employee.company || "");
      setLocation(employee.location || "");
      setDateOfJoining(employee.dateOfJoining || "");
      setDateOfBirth(employee.dateOfBirth || "");
      setAddress(employee.address || "");
      setGender(employee.gender || "");
      setNationality(employee.nationality || "");
      setMaritalStatus(employee.maritalStatus || "");
      setPanNumber(employee.panNumber || "");
      setUanNumber(employee.uanNumber || "");
      setEmployeeCode(employee.employeeCode || "");
      setSkillsStr((employee.skills || []).join(", "));
      setCertificationsStr((employee.certifications || []).join(", "));
      setBankName(bankDetails?.bankName || "");
      setAccountNumber(bankDetails?.accountNumber || "");
      setIfscCode(bankDetails?.ifscCode || "");
      setErrorMessage(null);
      setFieldErrors({});
    }
  }, [open, employee, bankDetails]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setFieldErrors({});

    const skills = skillsStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const certifications = certificationsStr
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    const bankPayload =
      bankName && accountNumber && ifscCode
        ? { bankName, accountNumber, ifscCode }
        : undefined;

    try {
      const res = await adminUpdateEmployeeAction(employee.id, {
        name,
        phone,
        personalEmail: personalEmail || undefined,
        department,
        jobPosition,
        manager,
        company,
        location,
        dateOfJoining: dateOfJoining || undefined,
        dateOfBirth: dateOfBirth || undefined,
        address,
        gender,
        nationality,
        maritalStatus,
        panNumber,
        uanNumber,
        employeeCode,
        skills,
        certifications,
        bankDetails: bankPayload,
      });

      if (!res.success) {
        setErrorMessage(res.error || "Failed to update employee.");
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
        }
        return;
      }

      if (res.data) {
        onSuccess?.(res.data);
      }
      onOpenChange(false);
    } catch {
      setErrorMessage("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="max-w-2xl">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-brand" />
          <span>Manage Employee Profile — {employee.name}</span>
        </DialogTitle>
        <DialogDescription>
          Administrative authority to modify organization mapping, personal identifiers, and bank details.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="p-3 rounded-input bg-status-danger-bg border border-status-danger/30 text-xs text-status-danger flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <DialogContent className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
          {/* Section 1: Core Personal */}
          <div>
            <h4 className="text-xs font-bold text-text-primary border-b border-border pb-1 mb-2.5">
              1. Basic Personal Information
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Full Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  error={fieldErrors.name?.[0]}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Mobile Phone</label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Personal Email</label>
                <Input
                  value={personalEmail}
                  onChange={(e) => setPersonalEmail(e.target.value)}
                  placeholder="personal@example.com"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Date of Birth</label>
                <Input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Organization & Job */}
          <div>
            <h4 className="text-xs font-bold text-text-primary border-b border-border pb-1 mb-2.5">
              2. Job & Department Assignment
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Department</label>
                <Input
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Engineering"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Job Position</label>
                <Input
                  value={jobPosition}
                  onChange={(e) => setJobPosition(e.target.value)}
                  placeholder="e.g. Lead Engineer"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Reporting Manager</label>
                <Input
                  value={manager}
                  onChange={(e) => setManager(e.target.value)}
                  placeholder="Manager Name"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Company</label>
                <Input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Dayflow Inc."
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Location</label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bangalore"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Date of Joining</label>
                <Input
                  type="date"
                  value={dateOfJoining}
                  onChange={(e) => setDateOfJoining(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Statutory & Private Numbers */}
          <div>
            <h4 className="text-xs font-bold text-text-primary border-b border-border pb-1 mb-2.5">
              3. Private & Statutory Compliance
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">PAN Number</label>
                <Input
                  value={panNumber}
                  onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                  placeholder="ABCDE1234F"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">UAN Number</label>
                <Input
                  value={uanNumber}
                  onChange={(e) => setUanNumber(e.target.value)}
                  placeholder="100904587632"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Internal Employee Code</label>
                <Input
                  value={employeeCode}
                  onChange={(e) => setEmployeeCode(e.target.value)}
                  placeholder="EMP-001"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Skills & Certifications */}
          <div>
            <h4 className="text-xs font-bold text-text-primary border-b border-border pb-1 mb-2.5">
              4. Skills & Certifications
            </h4>
            <div className="space-y-2">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Skills (comma-separated)</label>
                <Input
                  value={skillsStr}
                  onChange={(e) => setSkillsStr(e.target.value)}
                  placeholder="TypeScript, React, PostgreSQL"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Certifications (comma-separated)</label>
                <Input
                  value={certificationsStr}
                  onChange={(e) => setCertificationsStr(e.target.value)}
                  placeholder="AWS Solutions Architect, PMP"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Bank Details */}
          <div>
            <h4 className="text-xs font-bold text-text-primary border-b border-border pb-1 mb-2.5">
              5. Bank Disbursal Account
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Bank Name</label>
                <Input
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="HDFC Bank"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">Account Number</label>
                <Input
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="1234567890"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-text-secondary">IFSC Code</label>
                <Input
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  placeholder="HDFC0001234"
                />
              </div>
            </div>
          </div>
        </DialogContent>

        <DialogFooter className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={isLoading} className="gap-2">
            {isLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving Record...</span>
              </>
            ) : (
              <span>Save Record</span>
            )}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
