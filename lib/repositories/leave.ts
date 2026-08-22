import { createClient } from "@/lib/supabase/server";
import { isUUID } from "@/lib/utils";
import { getEmployeeById } from "@/lib/repositories/employee";
import { TimeOffRequest, TimeOffType, TimeOffStatus, LeaveAllocation } from "@/types";
import { loadLocalStore, saveLocalStore } from "./persistence";

export interface LeaveFilter {
  employeeId?: string;
  status?: TimeOffStatus;
  leaveType?: TimeOffType;
  startDate?: string;
  endDate?: string;
  searchQuery?: string;
}

/**
 * Maps database snake_case row to domain TimeOffRequest entity with employee details.
 */
function mapRowToLeaveRequest(row: Record<string, unknown>): TimeOffRequest {
  const emp = (row.employees as Record<string, unknown>) || {};
  return {
    id: String(row.id),
    employeeId: String(row.employee_id),
    employeeName: emp.name ? String(emp.name) : undefined,
    employeeLoginId: emp.login_id ? String(emp.login_id) : undefined,
    employeeDepartment: emp.department ? String(emp.department) : undefined,
    type: (row.leave_type as TimeOffType) || "paid",
    startDate: String(row.start_date),
    endDate: String(row.end_date),
    daysCount: Number(row.days_count || 1.0),
    remarks: row.remarks ? String(row.remarks) : undefined,
    attachmentUrl: row.attachment_url ? String(row.attachment_url) : undefined,
    status: (row.status as TimeOffStatus) || "pending",
    reviewerId: row.reviewed_by ? String(row.reviewed_by) : undefined,
    reviewerName: row.reviewer_name ? String(row.reviewer_name) : undefined,
    reviewerComment: row.admin_comments ? String(row.admin_comments) : undefined,
    reviewedAt: row.reviewed_at ? String(row.reviewed_at) : undefined,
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
 * Calculates days count between start and end dates inclusive.
 */
export function calculateDaysCount(startDateStr: string, endDateStr: string): number {
  const start = new Date(startDateStr + "T00:00:00").getTime();
  const end = new Date(endDateStr + "T00:00:00").getTime();
  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diffDays);
}

/**
 * Fetches leave requests for a specific employee.
 */
export async function getEmployeeLeaveRequests(
  employeeId: string,
  filter?: LeaveFilter
): Promise<TimeOffRequest[]> {
  const resolvedId = await resolveToUUID(employeeId);

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      let query = supabase
        .from("leave_requests")
        .select("*, employees(name, login_id, department)")
        .eq("employee_id", resolvedId)
        .order("created_at", { ascending: false });

      if (filter?.status) {
        query = query.eq("status", filter.status);
      }
      if (filter?.leaveType) {
        query = query.eq("leave_type", filter.leaveType);
      }

      const { data, error } = await query;
      if (!error && data) {
        return data.map(mapRowToLeaveRequest);
      }
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  const emp = store.employees.find((e) => e.id === employeeId || e.id === resolvedId);
  let list = store.leaveRequests
    .filter((r) => r.employeeId === employeeId || r.employeeId === resolvedId || r.employeeLoginId === employeeId)
    .map((r) => ({
      ...r,
      employeeName: emp?.name || r.employeeName,
      employeeLoginId: emp?.loginId || r.employeeLoginId,
      employeeDepartment: emp?.department || r.employeeDepartment,
    }));

  if (filter?.status) {
    list = list.filter((r) => r.status === filter.status);
  }
  if (filter?.leaveType) {
    list = list.filter((r) => r.type === filter.leaveType);
  }

  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Fetches all leave requests across the company (Admin/HR).
 */
export async function getAllLeaveRequests(filter?: LeaveFilter): Promise<TimeOffRequest[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("leave_requests")
      .select("*, employees(name, login_id, department)")
      .order("created_at", { ascending: false });

    if (filter?.employeeId) {
      const resolvedEmpId = await resolveToUUID(filter.employeeId);
      if (isUUID(resolvedEmpId)) {
        query = query.eq("employee_id", resolvedEmpId);
      }
    }
    if (filter?.status) {
      query = query.eq("status", filter.status);
    }
    if (filter?.leaveType) {
      query = query.eq("leave_type", filter.leaveType);
    }

    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      return data.map(mapRowToLeaveRequest);
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  let list: TimeOffRequest[] = store.leaveRequests.map((r) => {
    const emp = store.employees.find((e) => e.id === r.employeeId);
    return {
      ...r,
      employeeName: emp?.name || r.employeeName,
      employeeLoginId: emp?.loginId || r.employeeLoginId,
      employeeDepartment: emp?.department || r.employeeDepartment,
    };
  });

  if (filter?.employeeId) {
    const resolvedId = await resolveToUUID(filter.employeeId);
    list = list.filter(
      (r) => r.employeeId === filter.employeeId || r.employeeId === resolvedId || r.employeeLoginId === filter.employeeId
    );
  }
  if (filter?.status) {
    list = list.filter((r) => r.status === filter.status);
  }
  if (filter?.leaveType) {
    list = list.filter((r) => r.type === filter.leaveType);
  }
  if (filter?.searchQuery) {
    const q = filter.searchQuery.toLowerCase();
    list = list.filter(
      (r) =>
        (r.employeeName && r.employeeName.toLowerCase().includes(q)) ||
        (r.employeeLoginId && r.employeeLoginId.toLowerCase().includes(q)) ||
        (r.employeeDepartment && r.employeeDepartment.toLowerCase().includes(q)) ||
        (r.remarks && r.remarks.toLowerCase().includes(q))
    );
  }

  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Fetches single leave request by ID.
 */
export async function getLeaveRequestById(id: string): Promise<TimeOffRequest | null> {
  try {
    const supabase = await createClient();
    if (isUUID(id)) {
      const { data, error } = await supabase
        .from("leave_requests")
        .select("*, employees(name, login_id, department)")
        .eq("id", id)
        .single();

      if (!error && data) {
        return mapRowToLeaveRequest(data);
      }
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  const found = store.leaveRequests.find((r) => r.id === id);
  if (found) {
    const emp = store.employees.find((e) => e.id === found.employeeId);
    return {
      ...found,
      employeeName: emp?.name || found.employeeName,
      employeeLoginId: emp?.loginId || found.employeeLoginId,
      employeeDepartment: emp?.department || found.employeeDepartment,
    };
  }
  return null;
}

/**
 * Creates a new leave request.
 */
export async function createLeaveRequest(
  data: Omit<TimeOffRequest, "id" | "createdAt" | "updatedAt">
): Promise<TimeOffRequest> {
  const timestamp = new Date().toISOString();
  const resolvedId = await resolveToUUID(data.employeeId);

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      const { data: created, error } = await supabase
        .from("leave_requests")
        .insert({
          employee_id: resolvedId,
          leave_type: data.type,
          start_date: data.startDate,
          end_date: data.endDate,
          days_count: data.daysCount,
          remarks: data.remarks || null,
          attachment_url: data.attachmentUrl || null,
          status: data.status || "pending",
        })
        .select("*, employees(name, login_id, department)")
        .single();

      if (!error && created) {
        return mapRowToLeaveRequest(created);
      }
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  const emp = store.employees.find((e) => e.id === resolvedId || e.id === data.employeeId);
  const newRecord: TimeOffRequest = {
    ...data,
    id: `leave-${Date.now()}`,
    employeeId: resolvedId,
    employeeName: emp?.name || data.employeeName,
    employeeLoginId: emp?.loginId || data.employeeLoginId,
    employeeDepartment: emp?.department || data.employeeDepartment,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  store.leaveRequests.unshift(newRecord);
  saveLocalStore(store);
  return newRecord;
}

/**
 * Updates leave request status (Approve / Reject).
 */
export async function updateLeaveRequestStatus(
  id: string,
  status: TimeOffStatus,
  reviewerId?: string,
  reviewerName?: string,
  reviewerComment?: string
): Promise<TimeOffRequest> {
  const timestamp = new Date().toISOString();
  const resolvedReviewerId = reviewerId ? await resolveToUUID(reviewerId) : null;

  try {
    const supabase = await createClient();
    if (isUUID(id)) {
      const { data, error } = await supabase
        .from("leave_requests")
        .update({
          status,
          reviewed_by: resolvedReviewerId && isUUID(resolvedReviewerId) ? resolvedReviewerId : null,
          admin_comments: reviewerComment || null,
          reviewed_at: timestamp,
          updated_at: timestamp,
        })
        .eq("id", id)
        .select("*, employees(name, login_id, department)")
        .single();

      if (!error && data) {
        return mapRowToLeaveRequest(data);
      }
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  const index = store.leaveRequests.findIndex((r) => r.id === id);
  if (index === -1) {
    throw new Error("Leave request not found");
  }

  const current = store.leaveRequests[index];
  const updated: TimeOffRequest = {
    ...current,
    status,
    reviewerId: resolvedReviewerId || reviewerId,
    reviewerName,
    reviewerComment,
    reviewedAt: timestamp,
    updatedAt: timestamp,
  };
  store.leaveRequests[index] = updated;
  saveLocalStore(store);
  return updated;
}

/**
 * Calculates available and used allocation for an employee.
 * Uses reference defaults (24 days Paid, 7 days Sick) per PRD Section 10.3.
 */
export async function getLeaveAllocation(employeeId: string): Promise<LeaveAllocation> {
  const resolvedId = await resolveToUUID(employeeId);
  const requests = await getEmployeeLeaveRequests(resolvedId);
  const approvedRequests = requests.filter((r) => r.status === "approved");

  const paidUsed = approvedRequests
    .filter((r) => r.type === "paid")
    .reduce((sum, r) => sum + r.daysCount, 0);

  const sickUsed = approvedRequests
    .filter((r) => r.type === "sick")
    .reduce((sum, r) => sum + r.daysCount, 0);

  const unpaidUsed = approvedRequests
    .filter((r) => r.type === "unpaid")
    .reduce((sum, r) => sum + r.daysCount, 0);

  let paidTotal = 24;
  let sickTotal = 7;

  try {
    const supabase = await createClient();
    if (isUUID(resolvedId)) {
      const { data } = await supabase
        .from("leave_allocations")
        .select("*")
        .eq("employee_id", resolvedId)
        .eq("year", new Date().getFullYear())
        .maybeSingle();

      if (data) {
        paidTotal = Number(data.paid_total || 24);
        sickTotal = Number(data.sick_total || 7);
      }
    }
  } catch {
    // In-memory fallback
  }

  const store = loadLocalStore();
  const localAlloc = store.leaveAllocations[employeeId] || store.leaveAllocations[resolvedId];
  if (localAlloc) {
    paidTotal = localAlloc.paidTotal || paidTotal;
    sickTotal = localAlloc.sickTotal || sickTotal;
  }

  return {
    paidAvailable: Math.max(0, paidTotal - paidUsed),
    paidTotal,
    paidUsed,
    sickAvailable: Math.max(0, sickTotal - sickUsed),
    sickTotal,
    sickUsed,
    unpaidUsed,
  };
}
