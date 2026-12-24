import { deactivateLicense } from "@/lib/license/verify";

export async function POST(request: Request) {
  let licenseKey = "";
  let instanceId: string | null = null;
  try {
    const body = (await request.json()) as {
      licenseKey?: unknown;
      instanceId?: unknown;
    };
    licenseKey = typeof body.licenseKey === "string" ? body.licenseKey : "";
    instanceId = typeof body.instanceId === "string" ? body.instanceId : null;
  } catch {
    return Response.json(
      { ok: false, error: "Petición no válida." },
      { status: 400 },
    );
  }

  const result = await deactivateLicense(licenseKey, instanceId);
  return Response.json(result, { status: result.ok ? 200 : result.status });
}
