import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api-error";
import { POST } from "../route";

const fetchAccessToken = vi.fn();
const fetchUserProfile = vi.fn();
const createSession = vi.fn();

vi.mock("@/lib/identity-service", () => ({
  fetchAccessToken: (...args: unknown[]) => fetchAccessToken(...args),
  fetchUserProfile: (...args: unknown[]) => fetchUserProfile(...args),
}));

vi.mock("@/lib/session", () => ({
  createSession: (...args: unknown[]) => createSession(...args),
}));

function request(body: unknown) {
  return new Request("http://localhost/api/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  fetchAccessToken.mockReset();
  fetchUserProfile.mockReset();
  createSession.mockReset();
});

describe("POST /api/auth/login", () => {
  it("returns 400 for an invalid payload without calling upstream services", async () => {
    const response = await POST(request({ username: "", password: "" }));

    expect(response.status).toBe(400);
    expect(fetchAccessToken).not.toHaveBeenCalled();
  });

  it("creates a session and returns ok on success", async () => {
    fetchAccessToken.mockResolvedValue({ accessToken: "token-1", expiresInSeconds: 3600 });
    fetchUserProfile.mockResolvedValue({ orgToken: "org-1", userName: "Nguyen Dung" });

    const response = await POST(request({ username: "94756921275", password: "Password@12345" }));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual({ ok: true, userName: "Nguyen Dung" });
    expect(createSession).toHaveBeenCalledWith({
      accessToken: "token-1",
      orgToken: "org-1",
      userName: "Nguyen Dung",
      expiresInSeconds: 3600,
    });
  });

  it("propagates the upstream status and message on failure", async () => {
    fetchAccessToken.mockRejectedValue(new ApiError(401, "Invalid username or password"));

    const response = await POST(request({ username: "94756921275", password: "wrong" }));
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe("Invalid username or password");
    expect(createSession).not.toHaveBeenCalled();
  });
});
