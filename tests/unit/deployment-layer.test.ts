import { afterEach, describe, expect, it } from "vitest";
import { getSiteUrl, isCustomProductionDomainSet } from "@/lib/site-config";
import { checkRateLimit, getClientIpKey } from "@/lib/security/rate-limit";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("getSiteUrl (Vercel & custom domain resolution)", () => {
  it("uses localhost by default in local dev", () => {
    delete process.env.SITE_URL;
    delete process.env.VERCEL;
    delete process.env.VERCEL_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    expect(getSiteUrl()).toBe("http://localhost:3000");
    expect(isCustomProductionDomainSet()).toBe(false);
  });

  it("ignores localhost SITE_URL on Vercel and uses VERCEL_PROJECT_PRODUCTION_URL", () => {
    process.env.SITE_URL = "http://localhost:3000";
    process.env.VERCEL = "1";
    process.env.VERCEL_ENV = "production";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "vectorone.vercel.app";
    expect(getSiteUrl()).toBe("https://vectorone.vercel.app");
    expect(isCustomProductionDomainSet()).toBe(false);
  });

  it("prefers custom production domain when SITE_URL is set", () => {
    process.env.SITE_URL = "https://vectorone.co.ke/";
    process.env.VERCEL = "1";
    process.env.VERCEL_ENV = "production";
    expect(getSiteUrl()).toBe("https://vectorone.co.ke");
    expect(isCustomProductionDomainSet()).toBe(true);
  });
});

describe("rate-limit helper", () => {
  it("blocks requests exceeding the window limit and returns retryAfterSeconds", () => {
    const key = `test-limit-${Date.now()}`;
    expect(checkRateLimit(key, { limit: 2, windowMs: 60_000 }).allowed).toBe(true);
    expect(checkRateLimit(key, { limit: 2, windowMs: 60_000 }).allowed).toBe(true);
    const blocked = checkRateLimit(key, { limit: 2, windowMs: 60_000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("prefers x-vercel-forwarded-for over x-forwarded-for", () => {
    const headers = new Headers({
      "x-vercel-forwarded-for": "197.232.1.10, 10.0.0.1",
      "x-forwarded-for": "203.0.113.5",
    });
    expect(getClientIpKey(headers)).toBe("197.232.1.10");
  });
});
