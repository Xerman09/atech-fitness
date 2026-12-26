import { createHash, randomBytes } from "node:crypto";
import { hash as argon2Hash, verify as argon2Verify } from "@node-rs/argon2";
import { SignJWT, jwtVerify } from "jose";
import type { UserRole } from "@atech/shared";

const ARGON2ID_ALGORITHM = 2;

const ACCESS_SECRET = new TextEncoder().encode(
  process.env.JWT_ACCESS_SECRET ?? "atech-dev-access-secret-key-min-32-chars!"
);
const REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET ?? "atech-dev-refresh-secret-key-min-32-chars!"
);

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  username: string;
}

export async function hashPassword(password: string): Promise<string> {
  return argon2Hash(password, {
    algorithm: ARGON2ID_ALGORITHM,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1
  });
}

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await argon2Verify(passwordHash, password);
  } catch {
    return false;
  }
}

export async function signAccessToken(payload: AccessTokenPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    username: payload.username
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_ACCESS_TTL ?? "15m")
    .sign(ACCESS_SECRET);
}

export async function verifyAccessToken(token: string): Promise<AccessTokenPayload> {
  const { payload } = await jwtVerify(token, ACCESS_SECRET);
  if (!payload.sub || typeof payload.email !== "string" || typeof payload.role !== "string") {
    throw new Error("Invalid access token payload");
  }
  return {
    sub: payload.sub,
    email: payload.email,
    role: payload.role as UserRole,
    username: typeof payload.username === "string" ? payload.username : ""
  };
}

export async function signRefreshToken(userId: string): Promise<{ token: string; tokenHash: string }> {
  const jti = randomBytes(16).toString("hex");
  const token = await new SignJWT({ jti, type: "refresh" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_REFRESH_TTL ?? "30d")
    .sign(REFRESH_SECRET);
  return { token, tokenHash: hashToken(token) };
}

export async function verifyRefreshToken(token: string): Promise<{ sub: string }> {
  const { payload } = await jwtVerify(token, REFRESH_SECRET);
  if (!payload.sub || payload.type !== "refresh") {
    throw new Error("Invalid refresh token");
  }
  return { sub: payload.sub };
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
