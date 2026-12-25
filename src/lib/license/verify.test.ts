import { describe, expect, it, vi } from "vitest";
import { getPublicCommerceConfig, safeHttpsUrl } from "@/config/commerce";
import { gumroad } from "@/config/pricing";
import { shouldRecheckLicense } from "@/lib/license/types";
import {
  activateLicense,
  gumroadPurchaseActive,
  validateLicense,
} from "@/lib/license/verify";

describe("commerce config", () => {
  it("activa Gumroad con los valores públicos aunque no haya variables de entorno", () => {
    const config = getPublicCommerceConfig({});
    expect(config.paymentsEnabled).toBe(true);
    expect(config.provider).toBe("gumroad");
    expect(config.checkout.monthly).toContain("monthly=true");
    expect(config.checkout.yearly).toContain("yearly=true");
    expect(config.checkout.monthly).toContain(gumroad.permalink);
  });

  it("permite apagar los cobros con PAYMENTS_ENABLED=false", () => {
    const config = getPublicCommerceConfig({ PAYMENTS_ENABLED: "false" });
    expect(config.paymentsEnabled).toBe(false);
    expect(config.checkout.monthly).toBe("");
  });

  it("usa los valores públicos si el override de entorno está vacío", () => {
    const config = getPublicCommerceConfig({
      NEXT_PUBLIC_GUMROAD_CHECKOUT_MONTHLY_URL: "",
      NEXT_PUBLIC_GUMROAD_CHECKOUT_YEARLY_URL: "",
      GUMROAD_PRODUCT_ID: "",
    });
    expect(config.paymentsEnabled).toBe(true);
    expect(config.checkout.monthly).toContain(gumroad.permalink);
  });

  it("rechaza enlaces de checkout que no sean https", () => {
    expect(safeHttpsUrl("javascript:alert(1)")).toBe("");
    expect(safeHttpsUrl("http://pay.example/monthly")).toBe("");
    expect(safeHttpsUrl("https://pay.example/monthly")).toBe(
      "https://pay.example/monthly",
    );
  });
});

describe("gumroadPurchaseActive", () => {
  const now = Date.parse("2026-12-25T12:00:00Z");

  it("mantiene Pro en una compra activa", () => {
    expect(
      gumroadPurchaseActive(
        {
          refunded: false,
          chargebacked: false,
          subscription_ended_at: null,
          subscription_cancelled_at: null,
          subscription_failed_at: null,
        },
        now,
      ),
    ).toBe(true);
  });

  it("mantiene Pro si la cancelación termina en el futuro", () => {
    expect(
      gumroadPurchaseActive(
        { subscription_cancelled_at: "2027-01-15T00:00:00Z" },
        now,
      ),
    ).toBe(true);
  });

  it("quita Pro si la suscripción terminó en el pasado", () => {
    expect(
      gumroadPurchaseActive(
        { subscription_ended_at: "2026-12-01T00:00:00Z" },
        now,
      ),
    ).toBe(false);
    expect(
      gumroadPurchaseActive(
        { subscription_cancelled_at: "2026-12-01T00:00:00Z" },
        now,
      ),
    ).toBe(false);
  });

  it("quita Pro si la compra está reembolsada o con cargo revertido", () => {
    expect(gumroadPurchaseActive({ refunded: true }, now)).toBe(false);
    expect(gumroadPurchaseActive({ chargebacked: true }, now)).toBe(false);
  });

  it("mantiene Pro durante una prueba gratuita activa", () => {
    expect(
      gumroadPurchaseActive(
        {
          refunded: false,
          chargebacked: false,
          price: 0,
          recurrence: "monthly",
          subscription_ended_at: null,
          subscription_cancelled_at: null,
          subscription_failed_at: null,
          free_trial_ends_at: "2027-01-01T00:00:00Z",
        },
        now,
      ),
    ).toBe(true);
  });

  it("mantiene Pro si el cobro falló pero la suscripción no ha terminado", () => {
    expect(
      gumroadPurchaseActive(
        {
          subscription_failed_at: "2026-12-24T00:00:00Z",
          subscription_ended_at: null,
        },
        now,
      ),
    ).toBe(true);
  });
});

describe("license verification", () => {
  it("no llama a Gumroad si los pagos están apagados", async () => {
    const fetchImpl = vi.fn();
    const result = await activateLicense("ABC", {
      env: { PAYMENTS_ENABLED: "false" },
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("verifica una licencia de Gumroad con mocks y sin incrementar usos", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          success: true,
          purchase: {
            refunded: false,
            chargebacked: false,
            product_id: gumroad.productId,
            recurrence: "yearly",
          },
        }),
        { status: 200 },
      );
    });

    const result = await activateLicense("GUM-1", {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(result).toEqual({
      ok: true,
      provider: "gumroad",
      instanceId: null,
      plan: "yearly",
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.gumroad.com/v2/licenses/verify");
    expect(String(init.body)).toContain("license_key=GUM-1");
    expect(String(init.body)).toContain("increment_uses_count=false");
    expect(String(init.body)).toContain(
      `product_id=${encodeURIComponent(gumroad.productId)}`,
    );
  });

  it("mantiene Pro si Gumroad marca la cancelación con fecha de fin futura", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          success: true,
          purchase: {
            refunded: false,
            chargebacked: false,
            product_id: gumroad.productId,
            recurrence: "monthly",
            subscription_cancelled_at: "2099-01-15T00:00:00Z",
            subscription_ended_at: null,
          },
        }),
        { status: 200 },
      );
    });
    const result = await activateLicense("GUM-CANCEL", {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(true);
  });

  it("rechaza una suscripción cuya fecha de fin ya pasó", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          success: true,
          purchase: {
            refunded: false,
            chargebacked: false,
            product_id: gumroad.productId,
            subscription_ended_at: "2020-01-01T00:00:00Z",
          },
        }),
        { status: 200 },
      );
    });
    const result = await activateLicense("GUM-ENDED", {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(false);
  });

  it("rechaza una compra reembolsada", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          success: true,
          purchase: {
            refunded: true,
            chargebacked: false,
            product_id: gumroad.productId,
          },
        }),
        { status: 200 },
      );
    });
    const result = await activateLicense("GUM-REFUND", {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(false);
  });

  it("rechaza una compra con cargo revertido", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          success: true,
          purchase: {
            refunded: false,
            chargebacked: true,
            product_id: gumroad.productId,
          },
        }),
        { status: 200 },
      );
    });
    const result = await activateLicense("GUM-CHARGEBACK", {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(false);
  });

  it("mantiene Pro en una prueba gratuita activa", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          success: true,
          purchase: {
            refunded: false,
            chargebacked: false,
            product_id: gumroad.productId,
            price: 0,
            recurrence: "monthly",
            subscription_ended_at: null,
            subscription_cancelled_at: null,
            subscription_failed_at: null,
          },
        }),
        { status: 200 },
      );
    });
    const result = await activateLicense("GUM-TRIAL", {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(true);
  });

  it("mantiene Pro si el cobro falló y la suscripción sigue sin terminar", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          success: true,
          purchase: {
            refunded: false,
            chargebacked: false,
            product_id: gumroad.productId,
            subscription_failed_at: "2026-12-24T00:00:00Z",
            subscription_ended_at: null,
          },
        }),
        { status: 200 },
      );
    });
    const result = await activateLicense("GUM-FAIL", {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(true);
  });

  it("rechaza una licencia si Gumroad no confirma success", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(
        JSON.stringify({ success: false, message: "That license does not exist." }),
        { status: 404 },
      );
    });
    const result = await validateLicense("BAD", null, {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.ok).toBe(false);
  });
});

describe("shouldRecheckLicense", () => {
  it("vuelve a comprobar como máximo una vez al día", () => {
    const now = Date.parse("2026-12-24T12:00:00Z");
    expect(shouldRecheckLicense(undefined, now)).toBe(true);
    expect(shouldRecheckLicense("2026-12-24T01:00:00Z", now)).toBe(false);
    expect(shouldRecheckLicense("2026-12-23T11:00:00Z", now)).toBe(true);
  });
});
