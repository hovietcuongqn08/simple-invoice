import "server-only";
import { cookies } from "next/headers";

const ACCESS_TOKEN_COOKIE = "si_access_token";
const ORG_TOKEN_COOKIE = "si_org_token";
const USER_NAME_COOKIE = "si_user_name";

export interface Session {
  accessToken: string;
  orgToken: string;
  userName: string;
}

interface CreateSessionInput extends Session {
  expiresInSeconds: number;
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function createSession({
  accessToken,
  orgToken,
  userName,
  expiresInSeconds,
}: CreateSessionInput) {
  const cookieStore = await cookies();
  const options = cookieOptions(expiresInSeconds);

  cookieStore.set(ACCESS_TOKEN_COOKIE, accessToken, options);
  cookieStore.set(ORG_TOKEN_COOKIE, orgToken, options);
  cookieStore.set(USER_NAME_COOKIE, userName, options);
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
  const orgToken = cookieStore.get(ORG_TOKEN_COOKIE)?.value;
  const userName = cookieStore.get(USER_NAME_COOKIE)?.value ?? "";

  if (!accessToken || !orgToken) {
    return null;
  }

  return { accessToken, orgToken, userName };
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
  cookieStore.delete(ORG_TOKEN_COOKIE);
  cookieStore.delete(USER_NAME_COOKIE);
}

export const SESSION_COOKIE_NAMES = {
  accessToken: ACCESS_TOKEN_COOKIE,
  orgToken: ORG_TOKEN_COOKIE,
  userName: USER_NAME_COOKIE,
};
