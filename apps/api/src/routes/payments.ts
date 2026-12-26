import { createHmac, randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  errorResponse,
  FulfillmentStatusSchema,
  KitOptionSchema,
  okResponse,
  type FulfillmentStatus,
  type KitOption
} from "@atech/shared";
import { authenticate, requireRoles } from "../auth/rbac.js";

export interface FulfillmentOrderRecord {
  id: string;
  registrationId: string;
  userId: string;
  kitOption: KitOption;
  subtotalAmount: string; // DECIMAL(10,2)
  shippingAmount: string; // DECIMAL(10,2)
  totalAmount: string; // DECIMAL(10,2)
  currency: string;
  paymentProvider: "paymongo" | "xendit";
  paymentChannel: "gcash" | "maya" | "card" | "instapay" | "free";
  paymentRef: string;
  paymentStatus: "pending" | "paid" | "failed";
  status: FulfillmentStatus;
  qcPhotoUrl: string | null;
  courier: string | null;
  trackingNo: string | null;
  shippingAddress: string | null;
  createdAt: string;
  updatedAt: string;
}

export class InMemoryOrderStore {
  private orders = new Map<string, FulfillmentOrderRecord>();

  save(order: FulfillmentOrderRecord): FulfillmentOrderRecord {
    this.orders.set(order.id, order);
    return order;
  }

  findById(id: string): FulfillmentOrderRecord | null {
    return this.orders.get(id) ?? null;
  }

  findByPaymentRef(ref: string): FulfillmentOrderRecord | null {
    for (const o of this.orders.values()) {
      if (o.paymentRef === ref) return o;
    }
    return null;
  }

  listByUser(userId: string): FulfillmentOrderRecord[] {
    return Array.from(this.orders.values()).filter((o) => o.userId === userId);
  }
}

const CheckoutSchema = z.object({
  registrationId: z.string().min(1),
  kitOption: KitOptionSchema,
  paymentChannel: z.enum(["gcash", "maya", "card", "instapay", "free"]).default("gcash"),
  shippingAddress: z.string().max(300).optional()
});

const WebhookSchema = z.object({
  paymentRef: z.string().min(1),
  event: z.enum(["payment.paid", "payment.failed"])
});

const UpdateFulfillmentSchema = z.object({
  status: FulfillmentStatusSchema,
  qcPhotoUrl: z.string().url().optional(),
  courier: z.string().max(60).optional(),
  trackingNo: z.string().max(80).optional()
});

export function signPaymentWebhook(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function calculateTierPricing(kitOption: KitOption): {
  subtotal: string;
  shipping: string;
  total: string;
} {
  if (kitOption === "free_digital") {
    return { subtotal: "0.00", shipping: "0.00", total: "0.00" };
  }
  if (kitOption === "medal_only") {
    return { subtotal: "599.00", shipping: "120.00", total: "719.00" };
  }
  return { subtotal: "1299.00", shipping: "150.00", total: "1449.00" };
}

export async function registerPaymentRoutes(
  app: FastifyInstance,
  store: InMemoryOrderStore
): Promise<void> {
  app.post("/api/payments/checkout", { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = CheckoutSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send(errorResponse("VALIDATION_ERROR", "Invalid checkout payload", parsed.error.flatten()));
    }

    const pricing = calculateTierPricing(parsed.data.kitOption);
    const isFree = parsed.data.kitOption === "free_digital";
    const now = new Date().toISOString();
    const paymentRef = `pm_${randomUUID().replace(/-/g, "").slice(0, 16)}`;

    const order: FulfillmentOrderRecord = {
      id: randomUUID(),
      registrationId: parsed.data.registrationId,
      userId: request.authUser!.sub,
      kitOption: parsed.data.kitOption,
      subtotalAmount: pricing.subtotal,
      shippingAmount: pricing.shipping,
      totalAmount: pricing.total,
      currency: "PHP",
      paymentProvider: "paymongo",
      paymentChannel: isFree ? "free" : parsed.data.paymentChannel,
      paymentRef,
      paymentStatus: isFree ? "paid" : "pending",
      status: isFree ? "delivered" : "pending",
      qcPhotoUrl: null,
      courier: null,
      trackingNo: null,
      shippingAddress: parsed.data.shippingAddress ?? null,
      createdAt: now,
      updatedAt: now
    };

    store.save(order);
    return reply.code(201).send(
      okResponse({
        order,
        checkoutUrl: isFree
          ? null
          : `https://checkout.paymongo.com/atech/${paymentRef}?channel=${order.paymentChannel}`
      })
    );
  });

  app.post("/api/payments/webhook", async (request, reply) => {
    const parsed = WebhookSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send(errorResponse("VALIDATION_ERROR", "Invalid webhook body"));
    }

    const secret = process.env.PAYMONGO_WEBHOOK_SECRET ?? "whsec_placeholder";
    const providedSig = request.headers["x-atech-webhook-signature"];
    if (typeof providedSig === "string") {
      const expected = signPaymentWebhook(JSON.stringify(parsed.data), secret);
      if (providedSig !== expected) {
        return reply.code(401).send(errorResponse("INVALID_SIGNATURE", "Webhook signature mismatch"));
      }
    }

    const order = store.findByPaymentRef(parsed.data.paymentRef);
    if (!order) {
      return reply.code(404).send(errorResponse("NOT_FOUND", "Order not found"));
    }

    order.paymentStatus = parsed.data.event === "payment.paid" ? "paid" : "failed";
    order.updatedAt = new Date().toISOString();
    return reply.code(200).send(okResponse(order));
  });

  app.get("/api/fulfillment/orders", { preHandler: [authenticate] }, async (request, reply) => {
    const orders = store.listByUser(request.authUser!.sub);
    return reply.code(200).send(okResponse(orders, { total: orders.length }));
  });

  app.patch<{ Params: { id: string } }>(
    "/api/fulfillment/orders/:id",
    { preHandler: [authenticate, requireRoles("organizer", "super_admin")] },
    async (request, reply) => {
      const order = store.findById(request.params.id);
      if (!order) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Fulfillment order not found"));
      }

      const parsed = UpdateFulfillmentSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply
          .code(400)
          .send(errorResponse("VALIDATION_ERROR", "Invalid fulfillment update", parsed.error.flatten()));
      }

      order.status = parsed.data.status;
      if (parsed.data.qcPhotoUrl !== undefined) order.qcPhotoUrl = parsed.data.qcPhotoUrl;
      if (parsed.data.courier !== undefined) order.courier = parsed.data.courier;
      if (parsed.data.trackingNo !== undefined) order.trackingNo = parsed.data.trackingNo;
      order.updatedAt = new Date().toISOString();

      return reply.code(200).send(okResponse(order));
    }
  );
}
