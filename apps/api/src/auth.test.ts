import { describe, expect, it } from "vitest";
import { buildServer } from "./index.js";

describe("Auth, RBAC & Privacy Zone API", () => {
  it("registers, logs in, refreshes JWT, enforces RBAC, and manages privacy zones", async () => {
    const app = buildServer();

    const regRes = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "alex@atechfitness.app",
        password: "StrongPassword123!",
        name: "Alex Reyes",
        username: "alexreyes",
        city: "Baguio City"
      }
    });
    expect(regRes.statusCode).toBe(201);
    const regBody = regRes.json();
    expect(regBody.success).toBe(true);
    expect(regBody.data.user.role).toBe("athlete");
    const accessToken = regBody.data.accessToken as string;
    const refreshToken = regBody.data.refreshToken as string;

    const meRes = await app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: { authorization: `Bearer ${accessToken}` }
    });
    expect(meRes.statusCode).toBe(200);
    expect(meRes.json().data.username).toBe("alexreyes");

    const forbiddenRes = await app.inject({
      method: "GET",
      url: "/api/admin/rbac-check",
      headers: { authorization: `Bearer ${accessToken}` }
    });
    expect(forbiddenRes.statusCode).toBe(403);

    const refreshRes = await app.inject({
      method: "POST",
      url: "/api/auth/refresh",
      payload: { refreshToken }
    });
    expect(refreshRes.statusCode).toBe(200);
    const rotatedToken = refreshRes.json().data.accessToken as string;

    const invalidZoneRes = await app.inject({
      method: "POST",
      url: "/api/privacy-zones",
      headers: { authorization: `Bearer ${rotatedToken}` },
      payload: {
        label: "Too Small Zone",
        centerLat: 16.412,
        centerLng: 120.596,
        radiusM: 50
      }
    });
    expect(invalidZoneRes.statusCode).toBe(400);

    const createZoneRes = await app.inject({
      method: "POST",
      url: "/api/privacy-zones",
      headers: { authorization: `Bearer ${rotatedToken}` },
      payload: {
        label: "Home - Baguio",
        centerLat: 16.412,
        centerLng: 120.596,
        radiusM: 500
      }
    });
    expect(createZoneRes.statusCode).toBe(201);
    const zoneId = createZoneRes.json().data.id as string;

    const listRes = await app.inject({
      method: "GET",
      url: "/api/privacy-zones",
      headers: { authorization: `Bearer ${rotatedToken}` }
    });
    expect(listRes.statusCode).toBe(200);
    expect(listRes.json().data).toHaveLength(1);

    const delRes = await app.inject({
      method: "DELETE",
      url: `/api/privacy-zones/${zoneId}`,
      headers: { authorization: `Bearer ${rotatedToken}` }
    });
    expect(delRes.statusCode).toBe(200);

    const listAfterRes = await app.inject({
      method: "GET",
      url: "/api/privacy-zones",
      headers: { authorization: `Bearer ${rotatedToken}` }
    });
    expect(listAfterRes.json().data).toHaveLength(0);

    await app.close();
  });
});
