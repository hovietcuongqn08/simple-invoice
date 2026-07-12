import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations";
import { fetchAccessToken, fetchUserProfile } from "@/lib/identity-service";
import { createSession } from "@/lib/session";
import { toApiError } from "@/lib/api-error";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid credentials" },
      { status: 400 }
    );
  }

  try {
    const { accessToken, expiresInSeconds } = await fetchAccessToken(
      parsed.data.username,
      parsed.data.password
    );
    const profile = await fetchUserProfile(accessToken);

    await createSession({
      accessToken,
      orgToken: profile.orgToken,
      userName: profile.userName,
      expiresInSeconds,
    });

    return NextResponse.json({ ok: true, userName: profile.userName });
  } catch (error) {
    const apiError = toApiError(error, "Unable to sign in right now");
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}
