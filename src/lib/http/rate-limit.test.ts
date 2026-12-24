import { beforeEach, describe, expect, it } from "vitest";
import {
  rateLimit,
  readBoundedString,
  resetRateLimitForTests,
} from "@/lib/http/rate-limit";

describe("rateLimit", () => {
  beforeEach(() => {
    resetRateLimitForTests();
  });

  it("bloquea cuando se supera el límite de la ventana", () => {
    expect(rateLimit("ip-1", 2, 60_000, 1_000).ok).toBe(true);
    expect(rateLimit("ip-1", 2, 60_000, 1_100).ok).toBe(true);
    const blocked = rateLimit("ip-1", 2, 60_000, 1_200);
    expect(blocked.ok).toBe(false);
  });

  it("vuelve a permitir peticiones cuando acaba la ventana", () => {
    expect(rateLimit("ip-2", 1, 1_000, 5_000).ok).toBe(true);
    expect(rateLimit("ip-2", 1, 1_000, 5_500).ok).toBe(false);
    expect(rateLimit("ip-2", 1, 1_000, 6_100).ok).toBe(true);
  });
});

describe("readBoundedString", () => {
  it("rechaza claves vacías o demasiado largas", () => {
    expect(readBoundedString("  abc  ", 8)).toBe("abc");
    expect(readBoundedString("", 8)).toBeNull();
    expect(readBoundedString("a".repeat(9), 8)).toBeNull();
  });
});
