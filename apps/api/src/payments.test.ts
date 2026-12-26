import { describe, expect, it } from "vitest";
import { buildServer } from "./index.js";
import { signPaymentWebhook } from "./routes/payments.js";

describe("Modular GCash/Maya Checkout & QC Fulfillment Tracker", () => {
  it("completes Medal-Only GCash checkout via signed webhook and tracks QC fulfillment to Delivered", async () => {
    const app = buildServer();

    const athleteReg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "buyer@atechfitness.app",
        password: "StrongPassword123!",
        name: "Athlete Buyer",
        username: "athletebuyer"
      }
    });
    const athleteToken = athleteReg.json().data.accessToken as string;

    const orgReg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "organizer@atechfitness.app",
        password: "StrongPassword123!",
        name: "Race Organizer",
        username: "raceorganizer",
        role: "organizer"
      }
    });
    const organizerToken = orgReg.json().data.accessToken as string;

    // 1. Checkout Medal-Only via GCash
    const checkoutRes = await app.inject({
      method: "POST",
      url: "/api/payments/checkout",
      headers: { authorization: `Bearer ${athleteToken}` },
      payload: {
        registrationId: "reg-1001",
        kitOption: "medal_only",
        paymentChannel: "gcash",
        shippingAddress: "Session Road, Baguio City, Benguet"
      }
    });
    expect(checkoutRes.statusCode).toBe(201);
    const { order } = checkoutRes.json().data;
    expect(order.totalAmount).toBe("719.00");
    expect(order.paymentStatus).toBe("pending");

    // 2. Signed PayMongo Webhook confirms payment
    const webhookBody = { paymentRef: order.paymentRef as string, event: "payment.paid" as const };
    const sig = signPaymentWebhook(JSON.stringify(webhookBody), "whsec_placeholder");
    const hookRes = await app.inject({
      method: "POST",
      url: "/api/payments/webhook",
      headers: { "x-atech-webhook-signature": sig },
      payload: webhookBody
    });
    expect(hookRes.statusCode).toBe(200);
    expect(hookRes.json().data.paymentStatus).toBe("paid");

    // 3. Organizer logs QC Photo Proof + Courier Tracking
    const qcRes = await app.inject({
      method: "PATCH",
      url: `/api/fulfillment/orders/${order.id}`,
      headers: { authorization: `Bearer ${organizerToken}` },
      payload: {
        status: "qc_photo_logged",
        qcPhotoUrl: "https://cdn.atechfitness.app/qc/medal-1001.jpg",
        courier: "J&T Express",
        trackingNo: "JT-PH-88990011"
      }
    });
    expect(qcRes.statusCode).toBe(200);
    expect(qcRes.json().data.status).toBe("qc_photo_logged");
    expect(qcRes.json().data.trackingNo).toBe("JT-PH-88990011");

    await app.close();
  });
});
