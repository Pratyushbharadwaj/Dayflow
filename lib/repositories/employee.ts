import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { isUUID } from "@/lib/utils";
import { Employee, BankDetails, SalaryStructure, FullEmployeeProfile, UserRole } from "@/types";
import { EmployeeSelfUpdateInput, AdminEmployeeUpdateInput } from "@/lib/validation/employee";
import { loadLocalStore, saveLocalStore } from "./persistence";

/**
 * Synchronizes an employee record to the persistent local disk store.
 */
function syncMockEmployee(emp: Employee): void {
  const store = loadLocalStore();
  const index = store.employees.findIndex(
    (e) => e.id === emp.id || e.loginId === emp.loginId || e.email.toLowerCase() === emp.email.toLowerCase()
  );
  if (index >= 0) {
    store.employees[index] = { ...store.employees[index], ...emp };
  } else {
    store.employees.unshift({ ...emp });
  }

  // Ensure default salary structure and bank details exist in store
  if (!store.salaryStructures[emp.id]) {
    store.salaryStructures[emp.id] = {
      id: `sal-${emp.id}`,
      employeeId: emp.id,
      wage: 50000,
      wageType: "fixed",
      basic: 25000,
      hra: 12500,
      standardAllowance: 4167,
      performanceBonus: 2082.5,
      lta: 2082.5,
      fixedAllowance: 4168,
      professionalTax: 200,
      employeePf: 3000,
      employerPf: 3000,
      effectiveDate: "2026-01-01",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  if (!store.bankDetails[emp.id]) {
    store.bankDetails[emp.id] = {
      id: `bank-${emp.id}`,
      employeeId: emp.id,
      accountNumber: "987654321098",
      bankName: "HDFC Bank",
      ifscCode: "HDFC0001234",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  if (!store.leaveAllocations[emp.id]) {
    store.leaveAllocations[emp.id] = {
      paidAvailable: 24,
      paidTotal: 24,
      paidUsed: 0,
      sickAvailable: 7,
      sickTotal: 7,
      sickUsed: 0,
      unpaidUsed: 0,
    };
  }

  saveLocalStore(store);
}

/**
 * Maps database snake_case row to domain Employee entity.
 */
function mapRowToEmployee(row: Record<string, unknown>): Employee {
  return {
    id: String(row.id),
    authUserId: row.auth_user_id ? String(row.auth_user_id) : undefined,
    loginId: String(row.login_id),
    role: (row.role as UserRole) || "employee",
    name: String(row.name),
    email: String(row.email),
    personalEmail: row.personal_email ? String(row.personal_email) : undefined,
    phone: row.phone ? String(row.phone) : undefined,
    department: row.department ? String(row.department) : undefined,
    jobPosition: row.job_position ? String(row.job_position) : undefined,
    manager: row.manager ? String(row.manager) : undefined,
    company: row.company ? String(row.company) : "Dayflow Technologies Ltd.",
    location: row.location ? String(row.location) : "Bangalore, India",
    dateOfJoining: row.date_of_joining ? String(row.date_of_joining) : undefined,
    dateOfBirth: row.date_of_birth ? String(row.date_of_birth) : undefined,
    address: row.address ? String(row.address) : undefined,
    gender: row.gender ? String(row.gender) : undefined,
    nationality: row.nationality ? String(row.nationality) : undefined,
    maritalStatus: row.marital_status ? String(row.marital_status) : undefined,
    panNumber: row.pan_number ? String(row.pan_number) : undefined,
    uanNumber: row.uan_number ? String(row.uan_number) : undefined,
    employeeCode: row.employee_code ? String(row.employee_code) : undefined,
    profilePictureUrl: row.profile_picture_url ? String(row.profile_picture_url) : undefined,
    resumeUrl: row.resume_url ? String(row.resume_url) : undefined,
    skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
    certifications: Array.isArray(row.certifications) ? (row.certifications as string[]) : [],
    about: row.about ? String(row.about) : undefined,
    whatILove: row.what_i_love ? String(row.what_i_love) : undefined,
    interestsHobbies: row.interests_hobbies ? String(row.interests_hobbies) : undefined,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

/**
 * Fetches all employees with optional search query.
 */
export async function getAllEmployees(searchQuery?: string): Promise<Employee[]> {
  try {
    const supabase = await createClient();
    let query = supabase.from("employees").select("*").order("created_at", { ascending: false });

    if (searchQuery) {
      query = query.or(
        `name.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%,department.ilike.%${searchQuery}%,job_position.ilike.%${searchQuery}%,login_id.ilike.%${searchQuery}%`
      );
    }

    const { data, error } = await query;

    if (!error && data && data.length > 0) {
      const mapped = data.map(mapRowToEmployee);
      mapped.forEach(syncMockEmployee);
      return mapped;
    }
  } catch {
    // In-memory / persistent disk fallback
  }

  const store = loadLocalStore();
  let list = [...store.employees];

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.loginId.toLowerCase().includes(q) ||
        (e.department && e.department.toLowerCase().includes(q)) ||
        (e.jobPosition && e.jobPosition.toLowerCase().includes(q))
    );
  }

  return list;
}

/**
 * Fetches single employee by ID, Login ID, or Email.
 */
export async function getEmployeeById(id: string): Promise<Employee | null> {
  if (!id) return null;

  try {
    const supabase = await createClient();
    let query = supabase.from("employees").select("*");

    if (isUUID(id)) {
      query = query.eq("id", id);
    } else {
      query = query.or(`login_id.eq.${id},email.eq.${id}`);
    }

    const { data, error } = await query.maybeSingle();

    if (!error && data) {
      const mapped = mapRowToEmployee(data);
      syncMockEmployee(mapped);
      return mapped;
    }
  } catch {
    // Fallback
  }

  const store = loadLocalStore();
  const idLower = id.toLowerCase();
  const found = store.employees.find(
    (e) =>
      e.id === id ||
      e.loginId.toLowerCase() === idLower ||
      e.authUserId === id ||
      e.email.toLowerCase() === idLower
  );
  return found ? { ...found } : null;
}

/**
 * Fetches employee profile by associated Supabase Auth User ID.
 */
export async function getEmployeeByAuthUserId(authUserId: string): Promise<Employee | null> {
  if (!authUserId) return null;

  try {
    const supabase = await createClient();
    if (isUUID(authUserId)) {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("auth_user_id", authUserId)
        .maybeSingle();

      if (!error && data) {
        const mapped = mapRowToEmployee(data);
        syncMockEmployee(mapped);
        return mapped;
      }
    }
  } catch {
    // Fallback
  }

  const store = loadLocalStore();
  const found = store.employees.find((e) => e.authUserId === authUserId);
  return found ? { ...found } : null;
}

/**
 * Fetches bank details for an employee.
 */
export async function getEmployeeBankDetails(employeeId: string): Promise<BankDetails | null> {
  let resolvedId = employeeId;
  if (!isUUID(employeeId)) {
    const emp = await getEmployeeById(employeeId);
    if (emp) resolvedId = emp.id;
  }

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      const { data, error } = await supabase
        .from("bank_details")
        .select("*")
        .eq("employee_id", resolvedId)
        .maybeSingle();

      if (!error && data) {
        return {
          id: String(data.id),
          employeeId: String(data.employee_id),
          accountNumber: String(data.account_number),
          bankName: String(data.bank_name),
          ifscCode: String(data.ifsc_code),
          createdAt: String(data.created_at),
          updatedAt: String(data.updated_at),
        };
      }
    }
  } catch {
    // Fallback
  }

  const store = loadLocalStore();
  const details = store.bankDetails[employeeId] || store.bankDetails[resolvedId];
  return details ? { ...details } : null;
}

/**
 * Fetches salary structure for an employee.
 */
export async function getEmployeeSalaryStructure(employeeId: string): Promise<SalaryStructure | null> {
  let resolvedId = employeeId;
  if (!isUUID(employeeId)) {
    const emp = await getEmployeeById(employeeId);
    if (emp) resolvedId = emp.id;
  }

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      const { data, error } = await supabase
        .from("salary_structures")
        .select("*")
        .eq("employee_id", resolvedId)
        .maybeSingle();

      if (!error && data) {
        return {
          id: String(data.id),
          employeeId: String(data.employee_id),
          wage: Number(data.wage),
          wageType: "fixed",
          basic: Number(data.basic),
          hra: Number(data.hra),
          standardAllowance: Number(data.standard_allowance),
          performanceBonus: Number(data.performance_bonus),
          lta: Number(data.lta),
          fixedAllowance: Number(data.fixed_allowance),
          professionalTax: Number(data.professional_tax),
          employeePf: Number(data.employee_pf),
          employerPf: Number(data.employer_pf),
          effectiveDate: String(data.effective_date),
          createdAt: String(data.created_at),
          updatedAt: String(data.updated_at),
        };
      }
    }
  } catch {
    // Fallback
  }

  const store = loadLocalStore();
  const structure = store.salaryStructures[employeeId] || store.salaryStructures[resolvedId];
  return structure ? { ...structure } : null;
}

/**
 * Updates self-editable profile fields for normal employees.
 */
export async function updateEmployeeSelfProfile(
  employeeId: string,
  input: EmployeeSelfUpdateInput
): Promise<Employee> {
  const updatedTimestamp = new Date().toISOString();
  let resolvedId = employeeId;
  if (!isUUID(employeeId)) {
    const emp = await getEmployeeById(employeeId);
    if (emp) resolvedId = emp.id;
  }

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      const { data, error } = await supabase
        .from("employees")
        .update({
          phone: input.phone || null,
          address: input.address || null,
          profile_picture_url: input.profilePictureUrl || null,
          about: input.about || null,
          what_i_love: input.whatILove || null,
          interests_hobbies: input.interestsHobbies || null,
          updated_at: updatedTimestamp,
        })
        .eq("id", resolvedId)
        .select()
        .maybeSingle();

      if (!error && data) {
        const mapped = mapRowToEmployee(data);
        syncMockEmployee(mapped);
        return mapped;
      }
    }
  } catch {
    // Fallback
  }

  const store = loadLocalStore();
  const index = store.employees.findIndex((e) => e.id === employeeId || e.id === resolvedId || e.loginId === employeeId);
  if (index === -1) {
    throw new Error("Employee not found");
  }

  const current = store.employees[index];
  const updated: Employee = {
    ...current,
    ...input,
    updatedAt: updatedTimestamp,
  };
  store.employees[index] = updated;
  saveLocalStore(store);
  return updated;
}

/**
 * Updates administrative profile fields and bank details.
 */
export async function updateEmployeeAdminProfile(
  employeeId: string,
  input: AdminEmployeeUpdateInput
): Promise<Employee> {
  const updatedTimestamp = new Date().toISOString();
  let resolvedId = employeeId;
  if (!isUUID(employeeId)) {
    const emp = await getEmployeeById(employeeId);
    if (emp) resolvedId = emp.id;
  }

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      const { data, error } = await supabase
        .from("employees")
        .update({
          name: input.name,
          phone: input.phone || null,
          department: input.department || null,
          job_position: input.jobPosition || null,
          manager: input.manager || null,
          company: input.company || null,
          location: input.location || null,
          date_of_joining: input.dateOfJoining || null,
          date_of_birth: input.dateOfBirth || null,
          address: input.address || null,
          personal_email: input.personalEmail || null,
          gender: input.gender || null,
          nationality: input.nationality || null,
          marital_status: input.maritalStatus || null,
          pan_number: input.panNumber || null,
          uan_number: input.uanNumber || null,
          employee_code: input.employeeCode || null,
          profile_picture_url: input.profilePictureUrl || null,
          resume_url: input.resumeUrl || null,
          skills: input.skills || [],
          certifications: input.certifications || [],
          about: input.about || null,
          what_i_love: input.whatILove || null,
          interests_hobbies: input.interestsHobbies || null,
          updated_at: updatedTimestamp,
        })
        .eq("id", resolvedId)
        .select()
        .maybeSingle();

      if (!error && data) {
        const mapped = mapRowToEmployee(data);
        syncMockEmployee(mapped);
        return mapped;
      }
    }
  } catch {
    // Fallback
  }

  const store = loadLocalStore();
  const index = store.employees.findIndex((e) => e.id === employeeId || e.id === resolvedId || e.loginId === employeeId);
  if (index === -1) {
    throw new Error("Employee not found");
  }

  const current = store.employees[index];
  const updated: Employee = {
    ...current,
    ...input,
    updatedAt: updatedTimestamp,
  };
  store.employees[index] = updated;

  if (input.bankDetails) {
    store.bankDetails[resolvedId] = {
      id: store.bankDetails[resolvedId]?.id || `bank-${Date.now()}`,
      employeeId: resolvedId,
      accountNumber: input.bankDetails.accountNumber,
      bankName: input.bankDetails.bankName,
      ifscCode: input.bankDetails.ifscCode,
      createdAt: store.bankDetails[resolvedId]?.createdAt || updatedTimestamp,
      updatedAt: updatedTimestamp,
    };
  }

  saveLocalStore(store);
  return updated;
}

/**
 * Fetches full consolidated employee profile including bank details & salary.
 */
export async function getFullEmployeeProfile(employeeId: string): Promise<FullEmployeeProfile | null> {
  const employee = await getEmployeeById(employeeId);
  if (!employee) return null;

  const [bankDetails, salaryStructure] = await Promise.all([
    getEmployeeBankDetails(employee.id),
    getEmployeeSalaryStructure(employee.id),
  ]);

  return {
    employee,
    bankDetails,
    salaryStructure,
  };
}

/**
 * Creates a new employee profile (used during registration or administrative onboarding).
 */
export async function createEmployeeRecord(
  data: Partial<Employee> & { name: string; email: string; role: UserRole }
): Promise<Employee> {
  const timestamp = new Date().toISOString();
  const dbId = data.id && isUUID(data.id) ? data.id : crypto.randomUUID();
  const validAuthUserId = data.authUserId && isUUID(data.authUserId) ? data.authUserId : null;

  const newEmployee: Employee = {
    id: dbId,
    authUserId: validAuthUserId || data.authUserId || `user-${dbId}`,
    loginId: data.loginId || `OI${dbId.slice(0, 8).toUpperCase()}`,
    role: data.role,
    name: data.name,
    email: data.email,
    phone: data.phone || "+91 98765 00000",
    department: data.department || (data.role === "admin" || data.role === "hr" ? "Administration" : "Engineering"),
    jobPosition:
      data.jobPosition ||
      (data.role === "admin" ? "System Administrator" : data.role === "hr" ? "HR Manager" : "Software Engineer"),
    company: "Dayflow Technologies Ltd.",
    location: "Bangalore, India",
    dateOfJoining: data.dateOfJoining || new Date().toISOString().split("T")[0],
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  // 1. If Supabase is configured with Service Role key, insert into real PostgreSQL database
  if (isServiceRoleConfigured()) {
    const adminClient = await createAdminClient();

    // Check if employee with auth_user_id or email or login_id already exists in Supabase
    let existingQuery = adminClient.from("employees").select("*");
    if (validAuthUserId) {
      existingQuery = existingQuery.or(`auth_user_id.eq.${validAuthUserId},email.eq.${newEmployee.email},login_id.eq.${newEmployee.loginId}`);
    } else {
      existingQuery = existingQuery.or(`email.eq.${newEmployee.email},login_id.eq.${newEmployee.loginId}`);
    }

    const { data: existingRows } = await existingQuery;
    const existing = existingRows && existingRows.length > 0 ? existingRows[0] : null;

    if (existing) {
      const { data: updatedData, error: updateError } = await adminClient
        .from("employees")
        .update({
          auth_user_id: validAuthUserId || existing.auth_user_id,
          name: newEmployee.name,
          role: newEmployee.role,
          phone: newEmployee.phone || existing.phone,
          department: newEmployee.department || existing.department,
          job_position: newEmployee.jobPosition || existing.job_position,
          updated_at: timestamp,
        })
        .eq("id", existing.id)
        .select()
        .single();

      if (updateError) {
        throw new Error(`Database update failed: ${updateError.message}`);
      }

      if (updatedData) {
        const mapped = mapRowToEmployee(updatedData);
        syncMockEmployee(mapped);
        return mapped;
      }
    } else {
      const { data: insertedData, error: insertError } = await adminClient
        .from("employees")
        .insert({
          id: dbId,
          auth_user_id: validAuthUserId,
          login_id: newEmployee.loginId,
          role: newEmployee.role,
          name: newEmployee.name,
          email: newEmployee.email,
          phone: newEmployee.phone,
          department: newEmployee.department,
          job_position: newEmployee.jobPosition,
          company: newEmployee.company,
          location: newEmployee.location,
          date_of_joining: newEmployee.dateOfJoining,
          created_at: timestamp,
          updated_at: timestamp,
        })
        .select()
        .single();

      if (insertError) {
        throw new Error(`Database insert failed: ${insertError.message}`);
      }

      if (insertedData) {
        // Initialize default salary structure, bank details, and leave allocation
        try {
          await adminClient.from("salary_structures").insert({
            employee_id: insertedData.id,
            wage: 50000.00,
            wage_type: "fixed",
            basic: 25000.00,
            hra: 10000.00,
            standard_allowance: 4166.00,
            performance_bonus: 5000.00,
            lta: 2500.00,
            fixed_allowance: 3334.00,
            professional_tax: 200.00,
            employee_pf: 3000.00,
            employer_pf: 3000.00,
          });

          await adminClient.from("bank_details").insert({
            employee_id: insertedData.id,
            account_number: "987654321098",
            bankName: "HDFC Bank",
            ifsc_code: "HDFC0001234",
          });

          await adminClient.from("leave_allocations").insert({
            employee_id: insertedData.id,
            year: new Date().getFullYear(),
            paid_total: 24.0,
            sick_total: 7.0,
          });
        } catch {
          // Non-critical defaults
        }

        const mapped = mapRowToEmployee(insertedData);
        syncMockEmployee(mapped);
        return mapped;
      }
    }
  }

  // 2. Persistent local disk store fallback
  syncMockEmployee(newEmployee);
  return newEmployee;
}
