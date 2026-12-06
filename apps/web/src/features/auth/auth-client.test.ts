import { describe, expect, it } from "vitest";

import { toAuthClientError } from "./auth-client";

describe("toAuthClientError", () => {
  it.each([
    [{ status: 401, code: "INVALID_EMAIL_OR_PASSWORD" }, "Incorrect email or password."],
    [
      { status: 422, code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" },
      "An account with this email already exists.",
    ],
    [{ status: 429 }, "Too many attempts. Wait a moment and try again."],
    [{ status: 500, message: "connection refused" }, "Something went wrong. Please try again."],
    [
      { status: 400, code: "PASSWORD_TOO_SHORT", message: "Password too short" },
      "Password too short",
    ],
  ])("maps %o to a user-facing message", (error, message) => {
    expect(toAuthClientError(error).message).toBe(message);
  });

  it("falls back to the HTTP status when there is no code", () => {
    expect(toAuthClientError({ status: 503 }).code).toBe("HTTP_503");
  });
});
