import { describe, expect, it } from "vitest";
import { buildServer } from "./index.js";

describe("Virtual Marathon Engine, e-Bibs & Self-Serve Registration", () => {
  it("registers, issues instant e-Bib, switches distance self-serve, completes run, and verifies QR e-Cert", async () => {
    const app = buildServer();

    const regAuth = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "marathoner@atechfitness.app",
        password: "StrongPassword123!",
        name: "Marco Cruz",
        username: "marcocruz"
      }
    });
    const token = regAuth.json().data.accessToken as string;

    const listRes = await app.inject({ method: "GET", url: "/api/challenges" });
    expect(listRes.statusCode).toBe(200);
    const challengeId = listRes.json().data[0].id as string;

    // Register for 10K Medal-Only
    const joinRes = await app.inject({
      method: "POST",
      url: `/api/challenges/${challengeId}/register`,
      headers: { authorization: `Bearer ${token}` },
      payload: { distanceKey: "10K", kitOption: "medal_only" }
    });
    expect(joinRes.statusCode).toBe(201);
    const registration = joinRes.json().data;
    expect(registration.ebibNo).toMatch(/^ATECH-2026-\d+$/);
    expect(registration.amountPaid).toBe("599.00");

    // Self-serve distance switch to 21K before cutoff
    const switchRes = await app.inject({
      method: "PATCH",
      url: `/api/registrations/${registration.id}/distance`,
      headers: { authorization: `Bearer ${token}` },
      payload: { distanceKey: "21K" }
    });
    expect(switchRes.statusCode).toBe(200);
    expect(switchRes.json().data.distanceKey).toBe("21K");

    // Log 21.12 km progress to unlock e-Certificate
    const progressRes = await app.inject({
      method: "POST",
      url: `/api/registrations/${registration.id}/progress`,
      headers: { authorization: `Bearer ${token}` },
      payload: { addedKm: 21.12 }
    });
    expect(progressRes.statusCode).toBe(200);
    const completed = progressRes.json().data;
    expect(completed.status).toBe("completed");
    expect(completed.ecertQrCode).toBeTruthy();

    // Public zero-login e-Cert QR verification
    const verifyRes = await app.inject({
      method: "GET",
      url: `/api/ecert/${completed.ecertQrCode}`
    });
    expect(verifyRes.statusCode).toBe(200);
    expect(verifyRes.json().data.verified).toBe(true);

    await app.close();
  });
});
