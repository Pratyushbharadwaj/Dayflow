"use client";

import * as React from "react";
import { SalaryStructure } from "@/types";
import { updateSalaryStructureAction } from "@/lib/salary/actions";
import { calculateDefaultSalaryBreakup } from "@/lib/salary/calculations";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Banknote,
  Wand2,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Calendar,
} from "lucide-react";

interface EditSalaryDialogProps {
  salary: SalaryStructure | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeName?: string;
  onSuccess?: () => void;
}

export function EditSalaryDialog({
  salary,
  open,
  onOpenChange,
  employeeName,
  onSuccess,
}: EditSalaryDialogProps) {
  const [wage, setWage] = React.useState<number>(50000);
  const [basic, setBasic] = React.useState<number>(25000);
  const [hra, setHra] = React.useState<number>(12500);
  const [standardAllowance, setStandardAllowance] = React.useState<number>(4167);
  const [performanceBonus, setPerformanceBonus] = React.useState<number>(2082.5);
  const [lta, setLta] = React.useState<number>(2082.5);
  const [fixedAllowance, setFixedAllowance] = React.useState<number>(4168);
  const [professionalTax, setProfessionalTax] = React.useState<number>(200);
  const [employeePf, setEmployeePf] = React.useState<number>(3000);
  const [employerPf, setEmployerPf] = React.useState<number>(3000);
  const [effectiveDate, setEffectiveDate] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open && salary) {
      setWage(salary.wage || 50000);
      setBasic(salary.basic || 25000);
      setHra(salary.hra || 12500);
      setStandardAllowance(salary.standardAllowance || 4167);
      setPerformanceBonus(salary.performanceBonus || 2082.5);
      setLta(salary.lta || 2082.5);
      setFixedAllowance(salary.fixedAllowance || 4168);
      setProfessionalTax(salary.professionalTax || 200);
      setEmployeePf(salary.employeePf || 3000);
      setEmployerPf(salary.employerPf || 3000);
      setEffectiveDate(salary.effectiveDate || new Date().toISOString().split("T")[0]);
      setErrorMessage(null);
    }
  }, [open, salary]);

  // Apply standard reference breakup
  const handleAutoCalculate = () => {
    const calc = calculateDefaultSalaryBreakup(wage);
    setBasic(calc.basic);
    setHra(calc.hra);
    setStandardAllowance(calc.standardAllowance);
    setPerformanceBonus(calc.performanceBonus);
    setLta(calc.lta);
    setFixedAllowance(calc.fixedAllowance);
    setProfessionalTax(calc.professionalTax);
    setEmployeePf(calc.employeePf);
    setEmployerPf(calc.employerPf);
  };

  const currentEarningsSum =
    basic + hra + standardAllowance + performanceBonus + lta + fixedAllowance;
  const isOverWage = currentEarningsSum > wage + 1.0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!salary?.employeeId) return;

    if (isOverWage) {
      setErrorMessage("Total components sum cannot exceed total monthly wage.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await updateSalaryStructureAction({
        employeeId: salary.employeeId,
        wage,
        wageType: "fixed",
        basic,
        hra,
        standardAllowance,
        performanceBonus,
        lta,
        fixedAllowance,
        professionalTax,
        employeePf,
        employerPf,
        effectiveDate,
      });

      if (!res.success) {
        setErrorMessage(res.error || "Failed to update salary structure.");
        return;
      }

      onSuccess?.();
      onOpenChange(false);
    } catch {
      setErrorMessage("An unexpected error occurred while updating salary.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Banknote className="h-5 w-5 text-brand" />
              <span>Configure Salary Structure {employeeName ? `— ${employeeName}` : ""}</span>
            </DialogTitle>
            <DialogDescription>
              Update fixed compensation model and component allocations.
            </DialogDescription>
          </DialogHeader>

          {errorMessage && (
            <div className="p-3 rounded-input bg-status-danger-bg border border-status-danger/30 text-xs text-status-danger flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Wage Base & Auto-calculate Button */}
          <div className="p-4 rounded-input bg-surface-elevated border border-border space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-3">
              <div className="space-y-1 flex-1">
                <label className="text-xs font-bold text-text-primary">
                  Monthly Gross Wage (₹)
                </label>
                <Input
                  type="number"
                  value={wage}
                  onChange={(e) => setWage(Number(e.target.value) || 0)}
                  min={0}
                  required
                  className="font-mono text-sm font-bold"
                />
              </div>

              <Button
                type="button"
                variant="secondary"
                onClick={handleAutoCalculate}
                className="gap-1.5 text-xs font-semibold h-10 shrink-0"
              >
                <Wand2 className="h-4 w-4 text-brand" />
                <span>Auto-Calculate Breakup</span>
              </Button>
            </div>

            <div className="flex items-center justify-between text-xs text-text-muted pt-1 border-t border-border/40">
              <span>Earnings Total: <strong className="font-mono text-text-primary">₹{currentEarningsSum.toLocaleString("en-IN")}</strong></span>
              <span>Wage Base: <strong className="font-mono text-text-primary">₹{wage.toLocaleString("en-IN")}</strong></span>
            </div>
          </div>

          {/* Earnings Components Grid */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Earnings Components
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-text-primary">Basic Salary (₹)</label>
                <Input
                  type="number"
                  value={basic}
                  onChange={(e) => setBasic(Number(e.target.value) || 0)}
                  min={0}
                  className="font-mono text-xs h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-text-primary">HRA (₹)</label>
                <Input
                  type="number"
                  value={hra}
                  onChange={(e) => setHra(Number(e.target.value) || 0)}
                  min={0}
                  className="font-mono text-xs h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-text-primary">Standard Allowance (₹)</label>
                <Input
                  type="number"
                  value={standardAllowance}
                  onChange={(e) => setStandardAllowance(Number(e.target.value) || 0)}
                  min={0}
                  className="font-mono text-xs h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-text-primary">Performance Bonus (₹)</label>
                <Input
                  type="number"
                  value={performanceBonus}
                  onChange={(e) => setPerformanceBonus(Number(e.target.value) || 0)}
                  min={0}
                  className="font-mono text-xs h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-text-primary">LTA (₹)</label>
                <Input
                  type="number"
                  value={lta}
                  onChange={(e) => setLta(Number(e.target.value) || 0)}
                  min={0}
                  className="font-mono text-xs h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-text-primary">Fixed Allowance (Balance) (₹)</label>
                <Input
                  type="number"
                  value={fixedAllowance}
                  onChange={(e) => setFixedAllowance(Number(e.target.value) || 0)}
                  min={0}
                  className="font-mono text-xs h-9"
                />
              </div>
            </div>
          </div>

          {/* Deductions & Effective Date */}
          <div className="space-y-2 pt-2 border-t border-border/40">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Statutory Deductions & Effective Date
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-text-primary">Employee PF (₹)</label>
                <Input
                  type="number"
                  value={employeePf}
                  onChange={(e) => setEmployeePf(Number(e.target.value) || 0)}
                  min={0}
                  className="font-mono text-xs h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-text-primary">Employer PF (₹)</label>
                <Input
                  type="number"
                  value={employerPf}
                  onChange={(e) => setEmployerPf(Number(e.target.value) || 0)}
                  min={0}
                  className="font-mono text-xs h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-text-primary">Professional Tax (₹)</label>
                <Input
                  type="number"
                  value={professionalTax}
                  onChange={(e) => setProfessionalTax(Number(e.target.value) || 0)}
                  min={0}
                  className="font-mono text-xs h-9"
                />
              </div>
            </div>

            <div className="space-y-1 pt-2">
              <label className="font-semibold text-text-primary flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-text-muted" />
                <span>Effective Date</span>
              </label>
              <Input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                required
                className="font-mono text-xs h-9"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Discard
            </Button>
            <Button
              type="submit"
              disabled={isLoading || isOverWage}
              className="gap-1.5"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              <span>Save Salary Structure</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
