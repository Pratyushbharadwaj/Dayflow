"use client";

import * as React from "react";
import { Employee, BankDetails, SalaryStructure, UserRole } from "@/types";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Shield,
  CreditCard,
  Banknote,
  FileText,
  Building,
  MapPin,
  Heart,
  Sparkles,
  Award,
  Lock,
  Download,
  CheckCircle2,
} from "lucide-react";

interface ProfileTabsProps {
  employee: Employee;
  bankDetails?: BankDetails | null;
  salaryStructure?: SalaryStructure | null;
  viewerRole: UserRole;
  isSelf: boolean;
}

export function ProfileTabs({
  employee,
  bankDetails,
  salaryStructure,
  viewerRole,
  isSelf,
}: ProfileTabsProps) {
  const isAdminOrHr = viewerRole === "admin" || viewerRole === "hr";
  const canViewSalary = isAdminOrHr || isSelf;

  // Format currency helper
  const formatCurrency = (val?: number) => {
    if (val === undefined || val === null) return "₹0.00";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(val);
  };

  return (
    <Tabs defaultValue="main-info" className="space-y-6">
      <TabsList className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="main-info" className="gap-2">
          <User className="h-3.5 w-3.5" />
          <span>Main Information</span>
        </TabsTrigger>
        <TabsTrigger value="private-info" className="gap-2">
          <Shield className="h-3.5 w-3.5" />
          <span>Private Information</span>
        </TabsTrigger>
        <TabsTrigger value="bank-details" className="gap-2">
          <CreditCard className="h-3.5 w-3.5" />
          <span>Bank Details</span>
        </TabsTrigger>
        <TabsTrigger value="salary-info" className="gap-2">
          <Banknote className="h-3.5 w-3.5" />
          <span>Salary Info</span>
          {!canViewSalary && <Lock className="h-3 w-3 text-text-muted" />}
        </TabsTrigger>
        <TabsTrigger value="documents" className="gap-2">
          <FileText className="h-3.5 w-3.5" />
          <span>Documents</span>
        </TabsTrigger>
      </TabsList>

      {/* 1. Main Information Tab */}
      <TabsContent value="main-info" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Job & Organization */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Building className="h-4 w-4 text-brand" />
                <span>Job & Organization</span>
              </CardTitle>
              <CardDescription>Official employment mapping</CardDescription>
            </CardHeader>
            <CardContent className="text-xs space-y-3 divide-y divide-border/40">
              <div className="flex items-center justify-between py-1">
                <span className="text-text-secondary">Company</span>
                <span className="font-semibold text-text-primary">{employee.company || "Dayflow Inc."}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Department</span>
                <span className="font-semibold text-text-primary">{employee.department || "Unassigned"}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Job Position</span>
                <span className="font-semibold text-text-primary">{employee.jobPosition || "Employee"}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Manager / Lead</span>
                <span className="font-semibold text-text-primary">{employee.manager || "Direct Report"}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Location</span>
                <span className="font-semibold text-text-primary">{employee.location || "Headquarters"}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Date of Joining</span>
                <span className="font-mono font-medium text-text-primary">{employee.dateOfJoining || "Not Specified"}</span>
              </div>
            </CardContent>
          </Card>

          {/* Contact & Demographics */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <User className="h-4 w-4 text-status-success" />
                <span>Personal & Demographics</span>
              </CardTitle>
              <CardDescription>Personal background information</CardDescription>
            </CardHeader>
            <CardContent className="text-xs space-y-3 divide-y divide-border/40">
              <div className="flex items-center justify-between py-1">
                <span className="text-text-secondary">Work Email</span>
                <span className="font-mono text-text-primary">{employee.email}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Personal Email</span>
                <span className="font-mono text-text-primary">{employee.personalEmail || "None provided"}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Mobile Phone</span>
                <span className="font-mono text-text-primary">{employee.phone || "None provided"}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Date of Birth</span>
                <span className="font-mono text-text-primary">{employee.dateOfBirth || "Confidential"}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Gender / Nationality</span>
                <span className="text-text-primary font-medium">
                  {[employee.gender, employee.nationality].filter(Boolean).join(" • ") || "Not Specified"}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Marital Status</span>
                <span className="text-text-primary font-medium">{employee.maritalStatus || "Not Specified"}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Residing Address Card */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <MapPin className="h-4 w-4 text-status-warning" />
              <span>Residing Address</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-text-secondary">
            <p className="p-3 rounded-input bg-surface-elevated border border-border leading-relaxed text-text-primary">
              {employee.address || "No residential address registered."}
            </p>
          </CardContent>
        </Card>

        {/* Bio & Personal Statements */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold flex items-center gap-1.5 text-text-primary">
                <Sparkles className="h-3.5 w-3.5 text-brand" /> About
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-text-secondary leading-relaxed">
              {employee.about || "No professional summary provided."}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold flex items-center gap-1.5 text-text-primary">
                <Heart className="h-3.5 w-3.5 text-status-danger" /> What I Love
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-text-secondary leading-relaxed">
              {employee.whatILove || "No notes provided."}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold flex items-center gap-1.5 text-text-primary">
                <Award className="h-3.5 w-3.5 text-status-info" /> Interests & Hobbies
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-text-secondary leading-relaxed">
              {employee.interestsHobbies || "No hobbies registered."}
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* 2. Private Information Tab */}
      <TabsContent value="private-info" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Statutory Identifiers */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Shield className="h-4 w-4 text-brand" />
                <span>Statutory & Identification Numbers</span>
              </CardTitle>
              <CardDescription>Encrypted compliance records</CardDescription>
            </CardHeader>
            <CardContent className="text-xs space-y-3 divide-y divide-border/40">
              <div className="flex items-center justify-between py-1">
                <span className="text-text-secondary">PAN Number</span>
                <span className="font-mono font-semibold text-text-primary">{employee.panNumber || "Pending Verification"}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">UAN Number</span>
                <span className="font-mono font-semibold text-text-primary">{employee.uanNumber || "Pending Verification"}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-text-secondary">Employee / Internal Code</span>
                <span className="font-mono font-semibold text-brand">{employee.employeeCode || employee.loginId}</span>
              </div>
            </CardContent>
          </Card>

          {/* Skills & Certifications */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Award className="h-4 w-4 text-status-success" />
                <span>Skills & Certifications</span>
              </CardTitle>
              <CardDescription>Professional qualifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium text-text-secondary mb-2">Key Competencies</p>
                <div className="flex flex-wrap gap-1.5">
                  {employee.skills && employee.skills.length > 0 ? (
                    employee.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded-badge bg-surface-elevated border border-border text-[11px] text-text-primary font-medium"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-text-muted">No skills listed</span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-border/40">
                <p className="text-xs font-medium text-text-secondary mb-2">Certifications</p>
                <div className="space-y-1.5">
                  {employee.certifications && employee.certifications.length > 0 ? (
                    employee.certifications.map((cert) => (
                      <div
                        key={cert}
                        className="flex items-center gap-2 text-xs text-text-primary bg-surface-elevated/40 p-2 rounded-input border border-border/60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-status-success shrink-0" />
                        <span>{cert}</span>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-text-muted">No certifications recorded</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* 3. Bank Details Tab */}
      <TabsContent value="bank-details">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-brand" />
                  <span>Salary Disbursal Bank Account</span>
                </CardTitle>
                <CardDescription>Direct deposit bank credentials</CardDescription>
              </div>
              <Badge variant="success" dot>Verified</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {bankDetails ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-input bg-surface-elevated border border-border space-y-1">
                  <span className="text-[11px] text-text-muted font-medium">Bank Name</span>
                  <p className="text-sm font-bold text-text-primary">{bankDetails.bankName}</p>
                </div>
                <div className="p-4 rounded-input bg-surface-elevated border border-border space-y-1">
                  <span className="text-[11px] text-text-muted font-medium">Account Number</span>
                  <p className="text-sm font-mono font-bold text-text-primary">
                    {bankDetails.accountNumber}
                  </p>
                </div>
                <div className="p-4 rounded-input bg-surface-elevated border border-border space-y-1">
                  <span className="text-[11px] text-text-muted font-medium">IFSC Code</span>
                  <p className="text-sm font-mono font-bold text-brand">{bankDetails.ifscCode}</p>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-text-muted border border-dashed border-border rounded-input">
                No bank account details configured yet.
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* 4. Salary Information Tab (Role Protected) */}
      <TabsContent value="salary-info">
        {!canViewSalary ? (
          <Card className="border-status-danger/30 bg-status-danger-bg/20">
            <CardHeader className="text-center">
              <Lock className="h-8 w-8 text-status-danger mx-auto mb-2" />
              <CardTitle>Salary Information Protected</CardTitle>
              <CardDescription>
                You do not have authorization to view this employee&apos;s salary structure.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : salaryStructure ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-card bg-surface border border-border shadow-card space-y-1">
                <span className="text-xs font-medium text-text-muted">Total Monthly Wage</span>
                <p className="text-xl font-bold text-brand">{formatCurrency(salaryStructure.wage)}</p>
                <span className="text-[10px] text-text-secondary">Fixed Wage Structure</span>
              </div>
              <div className="p-4 rounded-card bg-surface border border-border shadow-card space-y-1">
                <span className="text-xs font-medium text-text-muted">Total Deductions (PF + PT)</span>
                <p className="text-xl font-bold text-status-danger">
                  {formatCurrency(salaryStructure.employeePf + salaryStructure.professionalTax)}
                </p>
                <span className="text-[10px] text-text-secondary">Statutory compliance withholding</span>
              </div>
              <div className="p-4 rounded-card bg-surface border border-border shadow-card space-y-1">
                <span className="text-xs font-medium text-text-muted">Estimated Net Monthly</span>
                <p className="text-xl font-bold text-status-success">
                  {formatCurrency(salaryStructure.wage - (salaryStructure.employeePf + salaryStructure.professionalTax))}
                </p>
                <span className="text-[10px] text-text-secondary">Before payable days proration</span>
              </div>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <Banknote className="h-4 w-4 text-brand" />
                      <span>Salary Structure Breakdown</span>
                    </CardTitle>
                    <CardDescription>
                      Effective from {salaryStructure.effectiveDate} • Fixed Monthly Structure
                    </CardDescription>
                  </div>
                  <Badge variant={isAdminOrHr ? "brand" : "default"}>
                    {isAdminOrHr ? "Admin Managed" : "Employee Read-Only"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  {/* Earnings */}
                  <div className="space-y-2.5">
                    <p className="font-semibold text-text-primary border-b border-border pb-1 text-xs">
                      Earnings Components
                    </p>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-text-secondary">Basic Pay (50%)</span>
                      <span className="font-mono font-medium text-text-primary">{formatCurrency(salaryStructure.basic)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-text-secondary">House Rent Allowance (HRA)</span>
                      <span className="font-mono font-medium text-text-primary">{formatCurrency(salaryStructure.hra)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-text-secondary">Standard Allowance</span>
                      <span className="font-mono font-medium text-text-primary">{formatCurrency(salaryStructure.standardAllowance)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-text-secondary">Performance Bonus</span>
                      <span className="font-mono font-medium text-text-primary">{formatCurrency(salaryStructure.performanceBonus)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-text-secondary">Leave Travel Allowance (LTA)</span>
                      <span className="font-mono font-medium text-text-primary">{formatCurrency(salaryStructure.lta)}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-text-secondary">Fixed Allowance</span>
                      <span className="font-mono font-medium text-text-primary">{formatCurrency(salaryStructure.fixedAllowance)}</span>
                    </div>
                  </div>

                  {/* Deductions & Statutory */}
                  <div className="space-y-2.5">
                    <p className="font-semibold text-text-primary border-b border-border pb-1 text-xs">
                      Statutory Deductions & Contributions
                    </p>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-text-secondary">Employee PF (12% of Basic)</span>
                      <span className="font-mono font-medium text-status-danger">-{formatCurrency(salaryStructure.employeePf)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-text-secondary">Professional Tax (PT)</span>
                      <span className="font-mono font-medium text-status-danger">-{formatCurrency(salaryStructure.professionalTax)}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-text-secondary">Employer PF Contribution</span>
                      <span className="font-mono font-medium text-text-muted">{formatCurrency(salaryStructure.employerPf)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardHeader className="text-center">
              <CardTitle>No Salary Structure Defined</CardTitle>
              <CardDescription>
                Salary structure will be configured in Phase 7.
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </TabsContent>

      {/* 5. Documents Tab */}
      <TabsContent value="documents">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-brand" />
              <span>Official Employee Documents</span>
            </CardTitle>
            <CardDescription>Verified attachments and resume</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-input bg-surface-elevated border border-border">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-md bg-brand/10 text-brand flex items-center justify-center">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-text-primary">Resume / Curriculum Vitae</p>
                  <p className="text-[10px] text-text-muted">Uploaded PDF document</p>
                </div>
              </div>

              {employee.resumeUrl ? (
                <a
                  href={employee.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-input text-xs font-medium bg-surface hover:bg-surface-hover border border-border text-text-primary transition-colors"
                >
                  <Download className="h-3 w-3 text-brand" />
                  <span>View Resume</span>
                </a>
              ) : (
                <Badge variant="default">Not Uploaded</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
