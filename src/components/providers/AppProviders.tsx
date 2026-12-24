"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { PublicCommerceConfig } from "@/config/commerce";
import type { Plan } from "@/lib/freemium";
import {
  shouldRecheckLicense,
  type LicenseRecord,
} from "@/lib/license/types";
import { readLocal, removeLocal, writeLocal } from "@/lib/storage/db";

const LICENSE_KEY = "claraviva.license";

type LicenseContextValue = {
  plan: Plan;
  license: LicenseRecord | null;
  commerce: PublicCommerceConfig;
  activate: (licenseKey: string) => Promise<string | null>;
  deactivate: () => Promise<void>;
};

const LicenseContext = createContext<LicenseContextValue | null>(null);

function normalizeStored(stored: LicenseRecord): LicenseRecord {
  return {
    ...stored,
    lastVerifiedAt: stored.lastVerifiedAt || stored.activatedAt || "",
  };
}

export function AppProviders({
  commerce,
  children,
}: {
  commerce: PublicCommerceConfig;
  children: ReactNode;
}) {
  const [license, setLicense] = useState<LicenseRecord | null>(null);

  useEffect(() => {
    const stored = readLocal<LicenseRecord | null>(LICENSE_KEY, null);
    if (!stored?.licenseKey) return;
    const record = normalizeStored(stored);
    queueMicrotask(() => setLicense(record));
    if (!shouldRecheckLicense(record.lastVerifiedAt)) return;

    void fetch("/api/license/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        licenseKey: record.licenseKey,
        instanceId: record.instanceId,
      }),
    })
      .then(async (response) => {
        const data = (await response.json()) as { ok?: boolean };
        if (!data.ok) {
          removeLocal(LICENSE_KEY);
          setLicense(null);
          return;
        }
        const refreshed: LicenseRecord = {
          ...record,
          lastVerifiedAt: new Date().toISOString(),
        };
        writeLocal(LICENSE_KEY, refreshed);
        setLicense(refreshed);
      })
      .catch(() => {
        // Si no hay red, se mantiene la licencia guardada en el dispositivo.
      });
  }, []);

  const activate = useCallback(async (licenseKey: string) => {
    const response = await fetch("/api/license/activate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ licenseKey }),
    });
    const data = (await response.json()) as {
      ok?: boolean;
      error?: string;
      provider?: LicenseRecord["provider"];
      instanceId?: string | null;
      plan?: LicenseRecord["plan"];
    };
    if (!data.ok || !data.provider) {
      return data.error ?? "No se ha podido activar la licencia.";
    }
    const now = new Date().toISOString();
    const record: LicenseRecord = {
      provider: data.provider,
      licenseKey: licenseKey.trim(),
      instanceId: data.instanceId ?? null,
      plan: data.plan ?? "pro",
      activatedAt: now,
      lastVerifiedAt: now,
    };
    writeLocal(LICENSE_KEY, record);
    setLicense(record);
    return null;
  }, []);

  const deactivate = useCallback(async () => {
    if (license) {
      await fetch("/api/license/deactivate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          licenseKey: license.licenseKey,
          instanceId: license.instanceId,
        }),
      }).catch(() => undefined);
    }
    removeLocal(LICENSE_KEY);
    setLicense(null);
  }, [license]);

  const value = useMemo<LicenseContextValue>(
    () => ({
      plan: license ? "pro" : "free",
      license,
      commerce,
      activate,
      deactivate,
    }),
    [license, commerce, activate, deactivate],
  );

  return (
    <LicenseContext.Provider value={value}>{children}</LicenseContext.Provider>
  );
}

export function useLicense() {
  const value = useContext(LicenseContext);
  if (!value) {
    throw new Error("useLicense debe usarse dentro de AppProviders");
  }
  return value;
}
