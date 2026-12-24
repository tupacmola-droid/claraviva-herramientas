import { describe, expect, it, vi } from "vitest";
import { getPublicCommerceConfig, safeHttpsUrl } from "@/config/commerce";
import {
  activateLicense,
  validateLicense,
} from "@/lib/license/verify";

const lemonEnv = {
  PAYMENT_PROVIDER: "lemonsqueezy",
  NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_MONTHLY_URL: "https://pay.example/monthly",
  NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_YEARLY_URL: "https://pay.example/yearly",
  LEMONSQUEEZY_STORE_ID: "11",
  LEMONSQUEEZY_VARIANT_ID_MONTHLY: "22",
  LEMONSQUEEZY_VARIANT_ID_YEARLY: "33",
};

const gumroadEnv = {
  PAYMENT_PROVIDER: "gumroad",
  NEXT_PUBLIC_GUMROAD_CHECKOUT_MONTHLY_URL: "https://gum.example/monthly",
  GUMROAD_PRODUCT_ID_MONTHLY: "prod-month",
  GUMROAD_PRODUCT_ID_YEARLY: "prod-year",
};

describe("commerce config", () => {
  it("desactiva los cobros si no hay variables de pago", () => {
    const config = getPublicCommerceConfig({});
    expect(config.paymentsEnabled).toBe(false);
    expect(config.checkout.monthly).toBe("");
  });

  it("rechaza enlaces de checkout que no sean https", () => {
    expect(safeHttpsUrl("javascript:alert(1)")).toBe("");
    expect(safeHttpsUrl("http://pay.example/monthly")).toBe("");
    expect(safeHttpsUrl("https://pay.example/monthly")).toBe(
      "https://pay.example/monthly",
    );
  });
});

describe("license verification", () => {
  it("no llama al proveedor si los pagos no están configurados", async () => {
    const fetchImpl = vi.fn();
    const result = await activateLicense("ABC", {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("activa una licencia de Lemon Squeezy con mocks", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          activated: true,
          error: null,
          instance: { id: "inst-1" },
          meta: { store_id: 11, variant_id: 22 },
        }),
        { status: 200 },
      );
    });

    const result = await activateLicense("KEY-1", {
      env: lemonEnv,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(result).toEqual({
      ok: true,
      provider: "lemonsqueezy",
      instanceId: "inst-1",
      plan: "monthly",
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.lemonsqueezy.com/v1/licenses/activate");
    expect(String(init.body)).toContain("license_key=KEY-1");
  });

  it("rechaza una licencia de otra tienda", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          valid: true,
          meta: { store_id: 99, variant_id: 22 },
        }),
        { status: 200 },
      );
    });
    const result = await validateLicense("KEY-1", "inst-1", {
      env: lemonEnv,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(false);
  });

  it("verifica una licencia de Gumroad con mocks", async () => {
    const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = String(init?.body ?? "");
      if (body.includes("product_id=prod-month")) {
        return new Response(
          JSON.stringify({
            success: true,
            purchase: { refunded: false, disputed: false },
          }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify({ success: false }), { status: 404 });
    });

    const result = await activateLicense("GUM-1", {
      env: gumroadEnv,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.provider).toBe("gumroad");
      expect(result.plan).toBe("monthly");
    }
  });
});
