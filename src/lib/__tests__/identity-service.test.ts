import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchAccessToken, fetchUserProfile } from "@/lib/identity-service";
import { ApiError } from "@/lib/api-error";

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

beforeEach(() => {
  vi.stubEnv("AUTH_BASE_URL", "https://auth.example.test");
  vi.stubEnv("API_BASE_URL", "https://api.example.test");
  vi.stubEnv("CLIENT_ID", "test-client-id");
  vi.stubEnv("CLIENT_SECRET", "test-client-secret");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("fetchAccessToken", () => {
  it("returns the access token and expiry on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(200, { access_token: "abc123", expires_in: 3600 })
      )
    );

    const result = await fetchAccessToken("94756921275", "Password@12345");
    expect(result.accessToken).toBe("abc123");
    expect(result.expiresInSeconds).toBe(3600);
  });

  it("throws a 401 ApiError on invalid credentials", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(400, { error: "invalid_grant", error_description: "Bad credentials" })
      )
    );

    await expect(fetchAccessToken("bad", "creds")).rejects.toMatchObject({
      status: 401,
      message: "Bad credentials",
    } satisfies Partial<ApiError>);
  });
});

describe("fetchUserProfile", () => {
  it("extracts the org token from a top-level memberships array", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(200, {
          firstName: "Nguyen",
          lastName: "Dung",
          memberships: [{ token: "org-token-1", organisationId: "org-1" }],
        })
      )
    );

    const profile = await fetchUserProfile("access-token");
    expect(profile.orgToken).toBe("org-token-1");
    expect(profile.organisationId).toBe("org-1");
    expect(profile.userName).toBe("Nguyen Dung");
  });

  it("extracts the org token from a data-wrapped memberships array", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(200, {
          data: { memberships: [{ token: "org-token-2" }] },
        })
      )
    );

    const profile = await fetchUserProfile("access-token");
    expect(profile.orgToken).toBe("org-token-2");
  });

  it("throws when the response has no memberships", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, {})));

    await expect(fetchUserProfile("access-token")).rejects.toMatchObject({
      status: 502,
    });
  });

  it("throws an ApiError with the upstream status on failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(401, { errors: [{ message: "Authentication failed" }] })
      )
    );

    await expect(fetchUserProfile("expired-token")).rejects.toMatchObject({
      status: 401,
      message: "Authentication failed",
    });
  });
});
