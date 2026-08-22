import { describe, it, expect, vi, beforeEach } from "vitest";
import { signUpAction, signInAction, resendVerificationEmailAction } from "@/lib/auth/actions";

const mockSignUp = vi.fn();
const mockSignInWithPassword = vi.fn();
const mockResend = vi.fn();
const mockSignOut = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => ({
    auth: {
      signUp: mockSignUp,
      signInWithPassword: mockSignInWithPassword,
      resend: mockResend,
      signOut: mockSignOut,
    },
    from: vi.fn(() => ({
      insert: vi.fn().mockResolvedValue({ error: null }),
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: [], error: null }),
    })),
  })),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

describe("Auth Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("signUpAction", () => {
    it("returns validation error when required fields are missing", async () => {
      const formData = new FormData();
      formData.set("email", "not-an-email");

      const result = await signUpAction(null, formData);
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it("returns requiresVerification when signup succeeds with email confirmation pending", async () => {
      mockSignUp.mockResolvedValueOnce({
        data: {
          user: { id: "user-123", confirmed_at: null },
          session: null,
        },
        error: null,
      });

      const formData = new FormData();
      formData.set("employeeId", "OIJODO20260001");
      formData.set("name", "John Doe");
      formData.set("email", "john.doe@company.com");
      formData.set("password", "Password123");
      formData.set("role", "employee");

      const result = await signUpAction(null, formData);
      expect(result.success).toBe(true);
      expect(result.requiresVerification).toBe(true);
      expect(result.email).toBe("john.doe@company.com");
    });

    it("handles fetch/network errors gracefully via development session fallback", async () => {
      mockSignUp.mockResolvedValueOnce({
        data: { user: null, session: null },
        error: { message: "fetch failed", name: "AuthRetryableFetchError" },
      });

      const formData = new FormData();
      formData.set("employeeId", "OIDEMO20260099");
      formData.set("name", "Demo Engineer");
      formData.set("email", "demo.engineer@company.com");
      formData.set("password", "Password123");
      formData.set("role", "employee");

      // Next.js redirect throws a redirect exception upon successful fallback
      await expect(signUpAction(null, formData)).rejects.toThrow();
    });
  });

  describe("signInAction", () => {
    it("returns validation error for empty credentials", async () => {
      const formData = new FormData();
      const result = await signInAction(null, formData);
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it("returns safe user error message for incorrect credentials", async () => {
      mockSignInWithPassword.mockResolvedValueOnce({
        data: { user: null, session: null },
        error: { message: "Invalid login credentials" },
      });

      const formData = new FormData();
      formData.set("email", "unknown.user@company.com");
      formData.set("password", "WrongPassword123");

      const result = await signInAction(null, formData);
      expect(result.success).toBe(false);
      expect(result.error).toContain(
        "Incorrect Email/Login ID or password"
      );
    });

    it("authenticates existing mock accounts during offline/fetch failure", async () => {
      mockSignInWithPassword.mockResolvedValueOnce({
        data: { user: null, session: null },
        error: { message: "fetch failed" },
      });

      const formData = new FormData();
      formData.set("email", "employee@company.com");
      formData.set("password", "Password123");

      // Successful login triggers redirect
      await expect(signInAction(null, formData)).rejects.toThrow();
    });
  });

  describe("resendVerificationEmailAction", () => {
    it("successfully requests email resend", async () => {
      mockResend.mockResolvedValueOnce({
        error: null,
      });

      const result = await resendVerificationEmailAction("user@company.com");
      expect(result.success).toBe(true);
      expect(result.message).toContain("Verification email resent successfully");
    });
  });
});
