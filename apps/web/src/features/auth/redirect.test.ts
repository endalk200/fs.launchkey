import { describe, expect, it } from "vitest";

import { sanitizeRedirect, validateAuthSearch } from "./redirect";

describe("sanitizeRedirect", () => {
  it.each(["/home", "/home?tab=profile", "/home#top", "/"])(
    "keeps the same-origin path %s",
    (path) => {
      expect(sanitizeRedirect(path)).toBe(path);
    },
  );

  it.each([
    ["a protocol-relative URL", "//evil.com"],
    ["a backslash trick", "/\\evil.com"],
    ["an absolute URL", "https://evil.com"],
    ["a javascript URL", "javascript:alert(1)"],
    ["a relative path", "home"],
    ["a tab-smuggled host", "/\t/evil.com"],
    ["a dot segment that normalizes to //", "/a/..//evil.com"],
    ["a single dot segment that normalizes to //", "/.//evil.com"],
    ["an encoded dot segment that normalizes to //", "/a/%2e%2e//evil.com"],
    ["a backslash after a dot segment that normalizes to //", "/a/../\\evil.com"],
    ["a non-string", 42],
  ])("rejects %s", (_, value) => {
    expect(sanitizeRedirect(value)).toBeUndefined();
  });
});

describe("validateAuthSearch", () => {
  it("overwrites an unsafe redirect instead of failing", () => {
    expect(validateAuthSearch({ redirect: "//evil.com" })).toStrictEqual({ redirect: undefined });
  });

  it("keeps a safe redirect", () => {
    expect(validateAuthSearch({ redirect: "/home" })).toStrictEqual({ redirect: "/home" });
  });
});
