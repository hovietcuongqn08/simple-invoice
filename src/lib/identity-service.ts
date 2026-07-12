import "server-only";
import { env } from "@/lib/env";
import { ApiError } from "@/lib/api-error";

export interface TokenResponse {
  accessToken: string;
  expiresInSeconds: number;
}

export interface ProfileResponse {
  orgToken: string;
  organisationId?: string;
  userName: string;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (Array.isArray(body?.errors) && body.errors[0]?.message) {
      return body.errors[0].message as string;
    }
    if (typeof body?.error_description === "string") {
      return body.error_description;
    }
    if (typeof body?.message === "string") {
      return body.message;
    }
  } catch {
    // response body wasn't JSON, fall through to statusText
  }
  return response.statusText || "Request failed";
}

export async function fetchAccessToken(
  username: string,
  password: string
): Promise<TokenResponse> {
  const response = await fetch(
    `${env.authBaseUrl}/t/101digital.core/oauth2/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.clientId,
        client_secret: env.clientSecret,
        grant_type: "password",
        scope: "openid",
        username,
        password,
      }),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(
      response.status === 400 ? 401 : response.status,
      message || "Invalid username or password"
    );
  }

  const data = await response.json();
  return {
    accessToken: data.access_token,
    expiresInSeconds: data.expires_in ?? 3600,
  };
}

export async function fetchUserProfile(
  accessToken: string
): Promise<ProfileResponse> {
  const response = await fetch(
    `${env.apiBaseUrl}/membership-service/1.0.0/users/me`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(response.status, message || "Failed to load user profile");
  }

  const json = await response.json();
  const data = json?.data ?? json;
  const memberships = data?.memberships;

  if (!Array.isArray(memberships) || !memberships[0]?.token) {
    throw new ApiError(502, "User profile did not contain an organisation token");
  }

  const displayName =
    [data?.firstName, data?.lastName].filter(Boolean).join(" ") ||
    data?.givenName ||
    data?.email ||
    "User";

  return {
    orgToken: memberships[0].token,
    organisationId: memberships[0].organisationId,
    userName: displayName,
  };
}
