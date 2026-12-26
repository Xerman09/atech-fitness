import type { FastifyReply, FastifyRequest } from "fastify";
import { errorResponse, type UserRole } from "@atech/shared";
import { verifyAccessToken, type AccessTokenPayload } from "./crypto.js";

declare module "fastify" {
  interface FastifyRequest {
    authUser?: AccessTokenPayload;
  }
}

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const header = request.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    reply.code(401).send(errorResponse("UNAUTHORIZED", "Missing or invalid Authorization header"));
    return;
  }

  const token = header.slice("Bearer ".length).trim();
  try {
    request.authUser = await verifyAccessToken(token);
  } catch {
    reply.code(401).send(errorResponse("INVALID_TOKEN", "Access token is invalid or expired"));
  }
}

export function requireRoles(...allowedRoles: UserRole[]) {
  return async function roleGuard(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    if (!request.authUser) {
      reply.code(401).send(errorResponse("UNAUTHORIZED", "Authentication required"));
      return;
    }
    if (!allowedRoles.includes(request.authUser.role)) {
      reply
        .code(403)
        .send(errorResponse("FORBIDDEN", "Insufficient role permissions for this resource"));
    }
  };
}
