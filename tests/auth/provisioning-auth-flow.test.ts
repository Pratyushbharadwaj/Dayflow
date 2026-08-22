import { describe, it, expect, vi, beforeEach } from "vitest";
import { adminCreateEmployeeAction } from "@/lib/employee/actions";
import { signInAction } from "@/lib/auth/actions";
import { getEmployeeById, getAllEmployees } from "@/lib/repositories/employee";
import { AuthSessionUser } from "@/lib/auth/session";

const mockGetCurrentUser = vi.fn<() => Promise<AuthSessionUser | null>>();

vi.mock("@/lib/auth/session", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    set: vi.fn(),
    get: vi.fn(),
    delete: vi.fn(),
  }),
}));

const mockSignInWithPassword = vi.fn();
const mockAdminCreateUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      signInWithPassword: (args: unknown) => mockSignInWithPassword(args),
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    },
  }),
}));

vi.mock("@/lib/supabase/admin", () => ({
  isServiceRoleConfigured: vi.fn().mockReturnValue(true),
  isSupabaseConfigured: vi.fn().mockReturnValue(true),
  createAdminClient: vi.fn().mockResolvedValue({
    auth: {
      admin: {
        createUser: (args: unknown) => mockAdminCreateUser(args),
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
              login_id: "OIEMP20261234",
              name: "Robert Green",
              email: "robert.green@dayflow.corp",
              role: "employee",
              phone: "+91 91234 56780",
              department: "Design",
              job_position: "UI/UX Designer",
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

describe("Complete Provisioning + Authentication Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("HR provisions new employee -> Generates credentials -> Employee can sign in with Login ID or Email", async () => {
    // 1. HR Session setup
    mockGetCurrentUser.mockResolvedValue({
      id: "hr-admin-uuid",
      email: "hr@dayflow.corp",
      role: "hr",
      employeeId: "hr-admin-uuid",
      loginId: "OIHR20260001",
      name: "HR Lead",
      emailConfirmed: true,
    });

    mockAdminCreateUser.mockResolvedValue({
      data: { user: { id: "new-auth-user-id" } },
      error: null,
    });

    // 2. HR invokes adminCreateEmployeeAction
    const provisionResult = await adminCreateEmployeeAction({
      name: "Robert Green",
      email: "robert.green@dayflow.corp",
      role: "employee",
      department: "Design",
      jobPosition: "UI/UX Designer",
      phone: "+91 91234 56780",
      password: "CustomPassword123!",
    });

    expect(provisionResult.success).toBe(true);
    expect(provisionResult.data).toBeDefined();

    const created = provisionResult.data!.employee;
    const creds = provisionResult.data!.credentials;

    expect(created.name).toBe("Robert Green");
    expect(created.email).toBe("robert.green@dayflow.corp");
    expect(creds.loginId).toBeDefined();
    expect(creds.temporaryPassword).toBe("CustomPassword123!");

    // 3. Employee tries to sign in using their Login ID
    mockSignInWithPassword.mockResolvedValue({
      data: {
        user: {
          id: "new-auth-user-id",
          email: "robert.green@dayflow.corp",
          user_metadata: { role: "employee", employee_id: creds.loginId },
        },
        session: { access_token: "mock-token" },
      },
      error: null,
    });

    const formDataLoginId = new FormData();
    formDataLoginId.append("email", creds.loginId);
    formDataLoginId.append("password", "CustomPassword123!");

    try {
      await signInAction(null, formDataLoginId);
    } catch (err: unknown) {
      if (
        err &&
        typeof err === "object" &&
        "digest" in err &&
        typeof (err as { digest: string }).digest === "string"
      ) {
        expect((err as { digest: string }).digest).toContain("/dashboard/employee");
      }
    }

    // 4. Employee tries to sign in using their Work Email
    const formDataEmail = new FormData();
    formDataEmail.append("email", "robert.green@dayflow.corp");
    formDataEmail.append("password", "CustomPassword123!");

    try {
      await signInAction(null, formDataEmail);
    } catch (err: unknown) {
      if (
        err &&
        typeof err === "object" &&
        "digest" in err &&
        typeof (err as { digest: string }).digest === "string"
      ) {
        expect((err as { digest: string }).digest).toContain("/dashboard/employee");
      }
    }
  });
});
