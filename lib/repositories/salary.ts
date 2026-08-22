import { createClient } from "@/lib/supabase/server";
import { isUUID } from "@/lib/utils";
import { getEmployeeById } from "@/lib/repositories/employee";
import { SalaryStructure, EmployeeSalaryOverview } from "@/types";
import {
  SalaryBreakupCalculation,
  calculateDefaultSalaryBreakup,
} from "@/lib/salary/calculations";
import { loadLocalStore, saveLocalStore } from "./persistence";

export type { SalaryBreakupCalculation, EmployeeSalaryOverview };
export { calculateDefaultSalaryBreakup };

/**
 * Maps database snake_case row to domain EmployeeSalaryOverview entity.
 */
function mapRowToSalary(row: Record<string, unknown>): EmployeeSalaryOverview {
  const emp = (row.employees as Record<string, unknown>) || {};
  return {
    id: String(row.id),
    employeeId: String(row.employee_id),
    employeeName: emp.name ? String(emp.name) : undefined,
    employeeLoginId: emp.login_id ? String(emp.login_id) : undefined,
    employeeDepartment: emp.department ? String(emp.department) : undefined,
    employeeJobPosition: emp.job_position ? String(emp.job_position) : undefined,
    wage: Number(row.wage),
    wageType: "fixed",
    basic: Number(row.basic),
    hra: Number(row.hra),
    standardAllowance: Number(row.standard_allowance),
    performanceBonus: Number(row.performance_bonus),
    lta: Number(row.lta),
    fixedAllowance: Number(row.fixed_allowance),
    professionalTax: Number(row.professional_tax),
    employeePf: Number(row.employee_pf),
    employerPf: Number(row.employer_pf),
    effectiveDate: String(row.effective_date),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

async function resolveToUUID(identifier: string): Promise<string> {
  if (isUUID(identifier)) return identifier;
  const emp = await getEmployeeById(identifier);
  if (emp && isUUID(emp.id)) return emp.id;
  return identifier;
}

/**
 * Fetches salary structure for a specific employee.
 */
export async function getSalaryStructureByEmployeeId(
  employeeId: string
): Promise<EmployeeSalaryOverview | null> {
  const resolvedId = await resolveToUUID(employeeId);

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      const { data, error } = await supabase
        .from("salary_structures")
        .select("*, employees(name, login_id, department, job_position)")
        .eq("employee_id", resolvedId)
        .maybeSingle();

      if (!error && data) {
        return mapRowToSalary(data);
      }
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  const emp = store.employees.find((e) => e.id === employeeId || e.id === resolvedId);
  const found = store.salaryStructures[employeeId] || store.salaryStructures[resolvedId];

  if (found) {
    return {
      ...found,
      employeeName: emp?.name,
      employeeLoginId: emp?.loginId,
      employeeDepartment: emp?.department,
      employeeJobPosition: emp?.jobPosition,
    };
  }

  // Generate fallback structure if employee exists
  if (emp) {
    const breakup = calculateDefaultSalaryBreakup(50000);
    const generated: EmployeeSalaryOverview = {
      id: `sal-${emp.id}`,
      employeeId: emp.id,
      employeeName: emp.name,
      employeeLoginId: emp.loginId,
      employeeDepartment: emp.department,
      employeeJobPosition: emp.jobPosition,
      wage: breakup.wage,
      wageType: "fixed",
      basic: breakup.basic,
      hra: breakup.hra,
      standardAllowance: breakup.standardAllowance,
      performanceBonus: breakup.performanceBonus,
      lta: breakup.lta,
      fixedAllowance: breakup.fixedAllowance,
      professionalTax: breakup.professionalTax,
      employeePf: breakup.employeePf,
      employerPf: breakup.employerPf,
      effectiveDate: "2026-01-01",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.salaryStructures[emp.id] = generated;
    saveLocalStore(store);
    return generated;
  }

  return null;
}

/**
 * Fetches all salary structures for Admin/HR payroll overview.
 */
export async function getAllSalaryStructures(): Promise<EmployeeSalaryOverview[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("salary_structures")
      .select("*, employees(name, login_id, department, job_position)")
      .order("created_at", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map(mapRowToSalary);
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  const list: EmployeeSalaryOverview[] = [];

  for (const emp of store.employees) {
    const structure = store.salaryStructures[emp.id];
    if (structure) {
      list.push({
        ...structure,
        employeeName: emp.name,
        employeeLoginId: emp.loginId,
        employeeDepartment: emp.department,
        employeeJobPosition: emp.jobPosition,
      });
    }
  }

  return list;
}

/**
 * Updates or creates a salary structure for an employee.
 */
export async function upsertSalaryStructure(
  employeeId: string,
  updates: Omit<SalaryStructure, "id" | "employeeId" | "createdAt" | "updatedAt">
): Promise<EmployeeSalaryOverview> {
  const timestamp = new Date().toISOString();
  const resolvedId = await resolveToUUID(employeeId);

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      const { data, error } = await supabase
        .from("salary_structures")
        .upsert(
          {
            employee_id: resolvedId,
            wage: updates.wage,
            wage_type: "fixed",
            basic: updates.basic,
            hra: updates.hra,
            standard_allowance: updates.standardAllowance,
            performance_bonus: updates.performanceBonus,
            lta: updates.lta,
            fixed_allowance: updates.fixedAllowance,
            professional_tax: updates.professionalTax,
            employee_pf: updates.employeePf,
            employer_pf: updates.employerPf,
            effective_date: updates.effectiveDate,
            updated_at: timestamp,
          },
          { onConflict: "employee_id" }
        )
        .select("*, employees(name, login_id, department, job_position)")
        .single();

      if (!error && data) {
        return mapRowToSalary(data);
      }
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  const emp = store.employees.find((e) => e.id === employeeId || e.id === resolvedId);
  const existing = store.salaryStructures[resolvedId] || store.salaryStructures[employeeId];

  const updatedRecord: EmployeeSalaryOverview = {
    id: existing ? existing.id : `sal-${Date.now()}`,
    employeeId: resolvedId,
    employeeName: emp?.name,
    employeeLoginId: emp?.loginId,
    employeeDepartment: emp?.department,
    employeeJobPosition: emp?.jobPosition,
    ...updates,
    createdAt: existing ? existing.createdAt : timestamp,
    updatedAt: timestamp,
  };

  store.salaryStructures[resolvedId] = updatedRecord;
  saveLocalStore(store);
  return updatedRecord;
}
