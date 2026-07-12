import { describe, expect, it } from "vitest";
import { decodeJwtPayload } from "@/lib/jwt";

function makeJwt(payload: Record<string, unknown>) {
  const encode = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj)).toString("base64url");
  return `${encode({ alg: "none" })}.${encode(payload)}.signature`;
}

describe("decodeJwtPayload", () => {
  it("decodes the payload of a well-formed JWT", () => {
    const token = makeJwt({ sub: "user-1", exp: 1700000000 });
    expect(decodeJwtPayload(token)).toEqual({ sub: "user-1", exp: 1700000000 });
  });

  it("returns null for a malformed token", () => {
    expect(decodeJwtPayload("not-a-jwt")).toBeNull();
  });

  it("returns null for an empty string", () => {
    expect(decodeJwtPayload("")).toBeNull();
  });
});
