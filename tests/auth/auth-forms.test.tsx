import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import SignInPage from "@/app/(auth)/sign-in/page";
import SignUpPage from "@/app/(auth)/sign-up/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => ({
    get: vi.fn((key: string) => (key === "email" ? "test@example.com" : null)),
  }),
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    useActionState: (action: unknown, initialState: unknown) => [
      initialState,
      vi.fn(),
      false,
    ],
  };
});

describe("Authentication UI Forms", () => {
  describe("SignInPage", () => {
    it("renders email/login id, password inputs and sign-in button", () => {
      render(<SignInPage />);
      expect(screen.getByText("Sign in to Dayflow")).toBeInTheDocument();
      expect(screen.getByLabelText(/work email or login id/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /create an account/i })).toBeInTheDocument();
    });
  });

  describe("SignUpPage", () => {
    it("renders employee id, full name, email, password, role options and register button", () => {
      render(<SignUpPage />);
      expect(screen.getByText("Create Dayflow Account")).toBeInTheDocument();
      expect(screen.getByLabelText(/employee id/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/work email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
      expect(screen.getByText("Employee")).toBeInTheDocument();
      expect(screen.getByText("HR Officer / Admin")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /register account/i })).toBeInTheDocument();
    });
  });
});
