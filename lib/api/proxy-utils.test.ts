import { describe, expect, it } from "vitest";
import { validatePathSegments } from "@/lib/api/path-validation";

describe("validatePathSegments", () => {
  it("accepts empty and valid identifier segments", () => {
    expect(validatePathSegments(undefined)).toBe(true);
    expect(validatePathSegments([])).toBe(true);
    expect(validatePathSegments(["calibration"])).toBe(true);
    expect(validatePathSegments(["0193c987-12ab-7f00-8000-000000000001", "outcomes"])).toBe(true);
    expect(validatePathSegments(["jev:jev-1.14.0"])).toBe(true);
  });

  it("rejects traversal, empty, and suspicious segments", () => {
    expect(validatePathSegments([".."])).toBe(false);
    expect(validatePathSegments(["."])).toBe(false);
    expect(validatePathSegments(["foo", "..", "bar"])).toBe(false);
    expect(validatePathSegments(["a/b"])).toBe(false);
    expect(validatePathSegments(["id?admin=1"])).toBe(false);
    expect(validatePathSegments(["%2e%2e"])).toBe(false);
    expect(validatePathSegments([""])).toBe(false);
  });
});
