import { AuthSessionUser } from "@/lib/auth/session";
import {
  getSalaryStructureByEmployeeId,
  getAllSalaryStructures,
  upsertSalaryStructure,
  calculateDefaultSalaryBreakup,
  EmployeeSalaryOverview,
  SalaryBreakupCalculation,
} from "@/lib/repositories/salary";
import { getEmployeeById } from "@/lib/repositories/employee";
import { canViewSalary, canManageSalary } from "./permissions";
import { SalaryStructureUpdateInput } from "@/lib/validation/salary";

export interface SalaryServiceResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface EmployeeSalaryPayload {
  structure: EmployeeSalaryOverview;
  breakup: SalaryBreakupCalculation;
}

export interface AdminPayrollPayload {
  records: EmployeeSalaryOverview[];
  totalMonthlyPayroll: number;
  totalAnnualPayroll: number;
  averageWage: number;
}

/**
 * Fetches salary structure for an employee with role permission verification.
 */
export async function fetchEmployeeSalaryOverview(
  caller: AuthSessionUser,
  targetEmployeeId: string
): Promise<SalaryServiceResult<EmployeeSalaryPayload>> {
  const targetEmployee = await getEmployeeById(targetEmployeeId);
  if (!targetEmployee) {
    return { success: false, error: "Employee profile not found." };
  }

  if (!canViewSalary(caller, targetEmployee.id, targetEmployee.authUserId)) {
    return {
      success: false,
      error: "Forbidden: You do not have permission to view salary information for this employee.",
    };
  }

  let structure = await getSalaryStructureByEmployeeId(targetEmployee.id);

  // If no salary structure exists, generate initial baseline from default ₹50,000 wage
  if (!structure) {
    const defaultBreakup = calculateDefaultSalaryBreakup(50000);
    structure = {
      id: `sal-${targetEmployee.id}`,
      employeeId: targetEmployee.id,
      employeeName: targetEmployee.name,
      employeeLoginId: targetEmployee.loginId,
      employeeDepartment: targetEmployee.department,
      employeeJobPosition: targetEmployee.jobPosition,
      wage: defaultBreakup.wage,
      wageType: "fixed",
      basic: defaultBreakup.basic,
      hra: defaultBreakup.hra,
      standardAllowance: defaultBreakup.standardAllowance,
      performanceBonus: defaultBreakup.performanceBonus,
      lta: defaultBreakup.lta,
      fixedAllowance: defaultBreakup.fixedAllowance,
      professionalTax: defaultBreakup.professionalTax,
      employeePf: defaultBreakup.employeePf,
      employerPf: defaultBreakup.employerPf,
      effectiveDate: new Date().toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  const totalEarnings =
    structure.basic +
    structure.hra +
    structure.standardAllowance +
    structure.performanceBonus +
    structure.lta +
    structure.fixedAllowance;

  const totalDeductions = structure.professionalTax + structure.employeePf;
  const netTakeHome = Math.round((totalEarnings - totalDeductions) * 100) / 100;
  const annualCtc = Math.round(structure.wage * 12 * 100) / 100;

  const breakup: SalaryBreakupCalculation = {
    wage: structure.wage,
    basic: structure.basic,
    hra: structure.hra,
    standardAllowance: structure.standardAllowance,
    performanceBonus: structure.performanceBonus,
    lta: structure.lta,
    fixedAllowance: structure.fixedAllowance,
    professionalTax: structure.professionalTax,
    employeePf: structure.employeePf,
    employerPf: structure.employerPf,
    totalEarnings,
    totalDeductions,
    netTakeHome,
    annualCtc,
  };

  return {
    success: true,
    data: {
      structure,
      breakup,
    },
  };
}

/**
 * Fetches organization payroll overview across all employees for Admin/HR.
 */
export async function fetchAdminPayrollOverview(
  caller: AuthSessionUser
): Promise<SalaryServiceResult<AdminPayrollPayload>> {
  if (!canManageSalary(caller)) {
    return {
      success: false,
      error: "Forbidden: Administrative access required to view company payroll.",
    };
  }

  const records = await getAllSalaryStructures();

  const totalMonthlyPayroll = records.reduce((sum, r) => sum + r.wage, 0);
  const totalAnnualPayroll = Math.round(totalMonthlyPayroll * 12 * 100) / 100;
  const averageWage =
    records.length > 0 ? Math.round((totalMonthlyPayroll / records.length) * 100) / 100 : 0;

  return {
    success: true,
    data: {
      records,
      totalMonthlyPayroll,
      totalAnnualPayroll,
      averageWage,
    },
  };
}

/**
 * Updates an employee's salary structure (Admin/HR only).
 */
export async function updateSalaryStructure(
  caller: AuthSessionUser,
  input: SalaryStructureUpdateInput
): Promise<SalaryServiceResult<EmployeeSalaryOverview>> {
  if (!canManageSalary(caller)) {
    return {
      success: false,
      error: "Forbidden: Only Admin and HR officers can configure salary structures.",
    };
  }

  const targetEmployee = await getEmployeeById(input.employeeId);
  if (!targetEmployee) {
    return { success: false, error: "Employee profile not found." };
  }

  const updated = await upsertSalaryStructure(targetEmployee.id, {
    wage: input.wage,
    wageType: "fixed",
    basic: input.basic,
    hra: input.hra,
    standardAllowance: input.standardAllowance,
    performanceBonus: input.performanceBonus,
    lta: input.lta,
    fixedAllowance: input.fixedAllowance,
    professionalTax: input.professionalTax,
    employeePf: input.employeePf,
    employerPf: input.employerPf,
    effectiveDate: input.effectiveDate,
  });

  return { success: true, data: updated };
}
