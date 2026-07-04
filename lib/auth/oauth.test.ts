import { describe, it, expect } from "vitest";

import { OAUTH_PROVIDERS, isOAuthProvider } from "@/lib/auth/oauth";

describe("OAUTH_PROVIDERS", () => {
  it("offers exactly the four supported providers with unique ids", () => {
    const ids = OAUTH_PROVIDERS.map((p) => p.id);
    expect(ids).toEqual(["google", "github", "azure", "apple"]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every provider a non-empty label", () => {
    for (const provider of OAUTH_PROVIDERS) {
      expect(provider.label.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("isOAuthProvider", () => {
  it("accepts every supported provider id", () => {
    for (const provider of OAUTH_PROVIDERS) {
      expect(isOAuthProvider(provider.id)).toBe(true);
    }
  });

  it("rejects unknown or unsupported providers", () => {
    expect(isOAuthProvider("facebook")).toBe(false);
    expect(isOAuthProvider("GOOGLE")).toBe(false);
    expect(isOAuthProvider("")).toBe(false);
  });

  it("rejects non-string input", () => {
    expect(isOAuthProvider(null)).toBe(false);
    expect(isOAuthProvider(undefined)).toBe(false);
    expect(isOAuthProvider(123)).toBe(false);
    expect(isOAuthProvider({ id: "google" })).toBe(false);
  });
});
