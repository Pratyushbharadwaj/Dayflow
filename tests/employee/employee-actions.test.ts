import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  updateSelfProfileAction,
  adminUpdateEmployeeAction,
  adminCreateEmployeeAction,
} from "@/lib/employee/actions";
import { AuthSessionUser } from "@/lib/auth/session";

const mockGetCurrentUser = vi.fn<() => Promise<AuthSessionUser | null>>();

vi.mock("@/lib/auth/session", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  isServiceRoleConfigured: vi.fn().mockReturnValue(true),
  isSupabaseConfigured: vi.fn().mockReturnValue(true),
  createAdminClient: vi.fn().mockResolvedValue({
    auth: {
      admin: {
        createUser: vi.fn().mockResolvedValue({
          data: { user: { id: "new-auth-user-id" } },
          error: null,
        }),
        deleteUser: vi.fn().mockResolvedValue({ error: null }),
      },
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        or: vi.fn().mockResolvedValue({ data: [] }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: {
              id: "new-emp-uuid",
              auth_user_id: "new-auth-user-id",
              login_id: "OIEMP20269999",
              name: "Alice Smith",
              email: "alice.smith@company.com",
              role: "hr",
              phone: "+91 91234 56789",
              department: "Human Resources",
              job_position: "Recruiter",
              company: "Dayflow Technologies Ltd.",
              location: "Bangalore, India",
              date_of_joining: "2026-08-22",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            error: null,
          }),
        }),
      }),
    }),
  }),
}));

describe("Employee Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("updateSelfProfileAction", () => {
    it("fails when user is not authenticated", async () => {
      mockGetCurrentUser.mockResolvedValue(null);
      const res = await updateSelfProfileAction("emp-001", {
        phone: "+91 99999 88888",
      });
      expect(res.success).toBe(false);
      expect(res.error).toContain("Unauthorized");
    });

    it("succeeds when employee updates allowed self fields", async () => {
      mockGetCurrentUser.mockResolvedValue({
        id: "emp-001",
        email: "employee@company.com",
        role: "employee",
        employeeId: "OIJODO20220001",
        name: "John Doe",
        emailConfirmed: true,
      });

      const res = await updateSelfProfileAction("emp-001", {
        phone: "+91 98765 00000",
        address: "New Address in Bangalore",
        about: "Updated bio description",
      });

      expect(res.success).toBe(true);
      expect(res.data?.phone).toBe("+91 98765 00000");
    });
  });

  describe("adminUpdateEmployeeAction", () => {
    it("fails when caller is a normal employee", async () => {
      mockGetCurrentUser.mockResolvedValue({
        id: "emp-001",
        email: "employee@company.com",
        role: "employee",
        employeeId: "OIJODO20220001",
        name: "John Doe",
        emailConfirmed: true,
      });

      const res = await adminUpdateEmployeeAction("emp-001", {
        name: "Hacked Name",
        department: "Unauthorized Dept",
      });

      expect(res.success).toBe(false);
      expect(res.error).toContain("Forbidden");
    });

    it("succeeds when caller is admin", async () => {
      mockGetCurrentUser.mockResolvedValue({
        id: "adm-001",
        email: "admin@company.com",
        role: "admin",
        employeeId: "OIADM20260001",
        name: "Sarah Admin",
        emailConfirmed: true,
      });

      const res = await adminUpdateEmployeeAction("emp-001", {
        name: "Johnathan Doe",
        department: "Core Engineering",
        jobPosition: "Staff Engineer",
      });

      expect(res.success).toBe(true);
      expect(res.data?.department).toBe("Core Engineering");
      expect(res.data?.jobPosition).toBe("Staff Engineer");
    });
  });

  describe("adminCreateEmployeeAction", () => {
    it("fails when caller is not admin or hr", async () => {
      mockGetCurrentUser.mockResolvedValue({
        id: "emp-001",
        email: "employee@company.com",
        role: "employee",
        employeeId: "OIJODO20220001",
        name: "John Doe",
        emailConfirmed: true,
      });

      const res = await adminCreateEmployeeAction({
        name: "New Worker",
        email: "new.worker@company.com",
        department: "Engineering",
        jobPosition: "Developer",
      });

      expect(res.success).toBe(false);
      expect(res.error).toContain("Forbidden");
    });

    it("provisions employee, generates credentials and returns login info when caller is HR", async () => {
      mockGetCurrentUser.mockResolvedValue({
        id: "hr-001",
        email: "hr@company.com",
        role: "hr",
        employeeId: "OIHR20260001",
        name: "HR Manager",
        emailConfirmed: true,
      });

      const res = await adminCreateEmployeeAction({
        name: "Alice Smith",
        email: "alice.smith@company.com",
        department: "Human Resources",
        jobPosition: "Recruiter",
        role: "hr",
        phone: "+91 91234 56789",
      });

      expect(res.success).toBe(true);
      expect(res.data?.employee.name).toBe("Alice Smith");
      expect(res.data?.employee.email).toBe("alice.smith@company.com");
      expect(res.data?.credentials.loginId).toBeDefined();
      expect(res.data?.credentials.temporaryPassword).toBeDefined();
      expect(res.data?.credentials.email).toBe("alice.smith@company.com");
    });
  });
});
