import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// Polyfill localStorage and sessionStorage for Node 26 + jsdom
if (typeof window !== "undefined") {
  const createStorageMock = () => {
    let store: Record<string, string> = {};
    return {
      getItem: (key: string) => store[key] || null,
      setItem: (key: string, value: string) => {
        store[key] = value.toString();
      },
      removeItem: (key: string) => {
        delete store[key];
      },
      clear: () => {
        store = {};
      },
      get length() {
        return Object.keys(store).length;
      },
      key: (index: number) => Object.keys(store)[index] || null,
    };
  };

  Object.defineProperty(window, "localStorage", {
    value: createStorageMock(),
    writable: true,
  });

  Object.defineProperty(window, "sessionStorage", {
    value: createStorageMock(),
    writable: true,
  });
}

// Global Supabase server mock for unit testing environment
vi.mock("@/lib/supabase/server", () => {
  const createChainable = () => {
    const chain: Record<string, unknown> = {
      select: () => chain,
      insert: () => Promise.resolve({ data: null, error: new Error("Mock test environment") }),
      update: () => chain,
      upsert: () => chain,
      delete: () => chain,
      eq: () => chain,
      or: () => chain,
      gte: () => chain,
      lte: () => chain,
      ilike: () => chain,
      order: () => Promise.resolve({ data: null, error: new Error("Mock test environment") }),
      single: () => Promise.resolve({ data: null, error: new Error("Mock test environment") }),
    };
    return chain;
  };

  return {
    createClient: vi.fn(() =>
      Promise.resolve({
        from: () => createChainable(),
        auth: {
          getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
          signUp: vi.fn().mockResolvedValue({ data: { user: null, session: null }, error: { message: "fetch failed" } }),
          signInWithPassword: vi.fn().mockResolvedValue({ data: { user: null, session: null }, error: { message: "fetch failed" } }),
          signOut: vi.fn().mockResolvedValue({ error: null }),
          resend: vi.fn().mockResolvedValue({ error: null }),
        },
      })
    ),
  };
});
