import { createClient } from "@/lib/supabase/server";
import { isUUID } from "@/lib/utils";
import { getEmployeeById } from "@/lib/repositories/employee";
import { Attendance, AttendanceStatus } from "@/types";
import { loadLocalStore, saveLocalStore } from "./persistence";

export interface AttendanceRecordWithEmployee extends Attendance {
  employeeName?: string;
  employeeLoginId?: string;
  employeeDepartment?: string;
}

export interface AttendanceFilter {
  employeeId?: string;
  startDate?: string;
  endDate?: string;
  date?: string;
  status?: AttendanceStatus;
  searchQuery?: string;
}

export interface AttendanceSummary {
  totalWorkingDays: number;
  daysPresent: number;
  daysLeave: number;
  daysAbsent: number;
  daysHalfDay: number;
  attendanceRate: number;
  totalWorkHours: number;
}

/**
 * Returns today's ISO date string (YYYY-MM-DD) in UTC.
 */
export function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * Maps database snake_case row to domain Attendance entity with employee details.
 */
function mapRowToAttendance(row: Record<string, unknown>): AttendanceRecordWithEmployee {
  const emp = (row.employees as Record<string, unknown>) || {};
  return {
    id: String(row.id),
    employeeId: String(row.employee_id),
    employeeName: emp.name ? String(emp.name) : undefined,
    employeeLoginId: emp.login_id ? String(emp.login_id) : undefined,
    employeeDepartment: emp.department ? String(emp.department) : undefined,
    date: String(row.date),
    checkIn: row.check_in ? String(row.check_in) : undefined,
    checkOut: row.check_out ? String(row.check_out) : undefined,
    workHours: row.work_hours !== undefined ? Number(row.work_hours) : 0,
    breakTime: row.break_time !== undefined ? Number(row.break_time) : 0,
    extraHours: row.extra_hours !== undefined ? Number(row.extra_hours) : 0,
    status: (row.status as AttendanceStatus) || "present",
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
 * Fetches today's attendance record for an employee.
 */
export async function getTodayAttendanceRecord(employeeId: string): Promise<AttendanceRecordWithEmployee | null> {
  const today = getTodayString();
  return getAttendanceRecordByDate(employeeId, today);
}

/**
 * Fetches attendance record for a specific employee on a specific date.
 */
export async function getAttendanceRecordByDate(employeeId: string, date: string): Promise<AttendanceRecordWithEmployee | null> {
  const resolvedId = await resolveToUUID(employeeId);

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      const { data, error } = await supabase
        .from("attendance")
        .select("*, employees(name, login_id, department)")
        .eq("employee_id", resolvedId)
        .eq("date", date)
        .maybeSingle();

      if (!error && data) {
        return mapRowToAttendance(data);
      }
    }
  } catch {
    // In-memory / persistent disk fallback
  }

  const store = loadLocalStore();
  const found = store.attendance.find(
    (a) => (a.employeeId === employeeId || a.employeeId === resolvedId) && a.date === date
  );
  if (found) {
    const emp = store.employees.find((e) => e.id === found.employeeId || e.id === resolvedId);
    return {
      ...found,
      employeeName: emp?.name,
      employeeLoginId: emp?.loginId,
      employeeDepartment: emp?.department,
    };
  }
  return null;
}

/**
 * Fetches all attendance records for a specific employee.
 */
export async function getEmployeeAttendanceRecords(
  employeeId: string,
  filter?: AttendanceFilter
): Promise<AttendanceRecordWithEmployee[]> {
  const resolvedId = await resolveToUUID(employeeId);

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      let query = supabase
        .from("attendance")
        .select("*, employees(name, login_id, department)")
        .eq("employee_id", resolvedId)
        .order("date", { ascending: false });

      if (filter?.startDate) {
        query = query.gte("date", filter.startDate);
      }
      if (filter?.endDate) {
        query = query.lte("date", filter.endDate);
      }
      if (filter?.status) {
        query = query.eq("status", filter.status);
      }

      const { data, error } = await query;
      if (!error && data) {
        return data.map(mapRowToAttendance);
      }
    }
  } catch {
    // In-memory / persistent disk fallback
  }

  const store = loadLocalStore();
  const emp = store.employees.find((e) => e.id === employeeId || e.id === resolvedId);
  let records = store.attendance
    .filter((a) => a.employeeId === employeeId || a.employeeId === resolvedId)
    .map((a) => ({
      ...a,
      employeeName: emp?.name,
      employeeLoginId: emp?.loginId,
      employeeDepartment: emp?.department,
    }));

  if (filter?.startDate) {
    records = records.filter((r) => r.date >= filter.startDate!);
  }
  if (filter?.endDate) {
    records = records.filter((r) => r.date <= filter.endDate!);
  }
  if (filter?.status) {
    records = records.filter((r) => r.status === filter.status);
  }

  return [...records].sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Calculates attendance summary metrics for an employee.
 */
export async function getAttendanceSummary(employeeId: string): Promise<AttendanceSummary> {
  const records = await getEmployeeAttendanceRecords(employeeId);
  const totalWorkingDays = records.length || 1;
  const daysPresent = records.filter((r) => r.status === "present").length;
  const daysLeave = records.filter((r) => r.status === "leave").length;
  const daysAbsent = records.filter((r) => r.status === "absent").length;
  const daysHalfDay = records.filter((r) => r.status === "half_day").length;
  const totalWorkHours = Math.round(records.reduce((sum, r) => sum + (r.workHours || 0), 0) * 100) / 100;
  const attendanceRate = totalWorkingDays > 0 ? Math.round(((daysPresent + daysHalfDay * 0.5) / totalWorkingDays) * 100) : 100;

  return {
    totalWorkingDays,
    daysPresent,
    daysLeave,
    daysAbsent,
    daysHalfDay,
    attendanceRate,
    totalWorkHours,
  };
}

/**
 * Fetches attendance records across all employees (Admin/HR).
 */
export async function getAllAttendanceRecords(
  filter?: AttendanceFilter
): Promise<AttendanceRecordWithEmployee[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("attendance")
      .select("*, employees(name, login_id, department)")
      .order("date", { ascending: false });

    if (filter?.employeeId) {
      const resolvedEmpId = await resolveToUUID(filter.employeeId);
      if (isUUID(resolvedEmpId)) {
        query = query.eq("employee_id", resolvedEmpId);
      }
    }
    if (filter?.date) {
      query = query.eq("date", filter.date);
    }
    if (filter?.startDate) {
      query = query.gte("date", filter.startDate);
    }
    if (filter?.endDate) {
      query = query.lte("date", filter.endDate);
    }
    if (filter?.status) {
      query = query.eq("status", filter.status);
    }

    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      return data.map(mapRowToAttendance);
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  let records: AttendanceRecordWithEmployee[] = store.attendance.map((a) => {
    const emp = store.employees.find((e) => e.id === a.employeeId);
    return {
      ...a,
      employeeName: emp?.name,
      employeeLoginId: emp?.loginId,
      employeeDepartment: emp?.department,
    };
  });

  if (filter?.employeeId) {
    const resolvedId = await resolveToUUID(filter.employeeId);
    records = records.filter(
      (r) => r.employeeId === filter.employeeId || r.employeeId === resolvedId || r.employeeLoginId === filter.employeeId
    );
  }
  if (filter?.date) {
    records = records.filter((r) => r.date === filter.date);
  }
  if (filter?.startDate) {
    records = records.filter((r) => r.date >= filter.startDate!);
  }
  if (filter?.endDate) {
    records = records.filter((r) => r.date <= filter.endDate!);
  }
  if (filter?.status) {
    records = records.filter((r) => r.status === filter.status);
  }
  if (filter?.searchQuery) {
    const q = filter.searchQuery.toLowerCase();
    records = records.filter(
      (r) =>
        (r.employeeName && r.employeeName.toLowerCase().includes(q)) ||
        (r.employeeLoginId && r.employeeLoginId.toLowerCase().includes(q)) ||
        (r.employeeDepartment && r.employeeDepartment.toLowerCase().includes(q))
    );
  }

  return records.sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Creates a new attendance record.
 */
export async function createAttendanceRecord(
  record: Omit<AttendanceRecordWithEmployee, "id" | "createdAt" | "updatedAt">
): Promise<AttendanceRecordWithEmployee> {
  const timestamp = new Date().toISOString();
  const resolvedId = await resolveToUUID(record.employeeId);

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      const { data, error } = await supabase
        .from("attendance")
        .insert({
          employee_id: resolvedId,
          date: record.date,
          check_in: record.checkIn || null,
          check_out: record.checkOut || null,
          work_hours: record.workHours || 0,
          break_time: record.breakTime || 0,
          extra_hours: record.extraHours || 0,
          status: record.status,
        })
        .select("*, employees(name, login_id, department)")
        .single();

      if (!error && data) {
        return mapRowToAttendance(data);
      }
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  const emp = store.employees.find((e) => e.id === resolvedId || e.id === record.employeeId);
  const created: AttendanceRecordWithEmployee = {
    ...record,
    id: `att-${Date.now()}`,
    employeeId: resolvedId,
    employeeName: emp?.name || record.employeeName,
    employeeLoginId: emp?.loginId || record.employeeLoginId,
    employeeDepartment: emp?.department || record.employeeDepartment,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  store.attendance.unshift(created);
  saveLocalStore(store);
  return created;
}

/**
 * Updates an existing attendance record.
 */
export async function updateAttendanceRecord(
  id: string,
  updates: Partial<Omit<AttendanceRecordWithEmployee, "id" | "createdAt" | "updatedAt">>
): Promise<AttendanceRecordWithEmployee> {
  const timestamp = new Date().toISOString();

  try {
    const supabase = await createClient();
    if (isUUID(id)) {
      const { data, error } = await supabase
        .from("attendance")
        .update({
          check_out: updates.checkOut || null,
          work_hours: updates.workHours !== undefined ? updates.workHours : undefined,
          status: updates.status,
          updated_at: timestamp,
        })
        .eq("id", id)
        .select("*, employees(name, login_id, department)")
        .single();

      if (!error && data) {
        return mapRowToAttendance(data);
      }
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  const index = store.attendance.findIndex((a) => a.id === id);
  if (index === -1) {
    throw new Error("Attendance record not found");
  }

  const current = store.attendance[index];
  const updated: AttendanceRecordWithEmployee = {
    ...current,
    ...updates,
    updatedAt: timestamp,
  };
  store.attendance[index] = updated;
  saveLocalStore(store);
  return updated;
}
