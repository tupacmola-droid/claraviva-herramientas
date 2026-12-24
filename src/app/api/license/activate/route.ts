import { activateLicense } from "@/lib/license/verify";

export async function POST(request: Request) {
  let licenseKey = "";
  try {
    const body = (await request.json()) as { licenseKey?: unknown };
    licenseKey = typeof body.licenseKey === "string" ? body.licenseKey : "";
  } catch {
    return Response.json(
      { ok: false, error: "Petición no válida." },
      { status: 400 },
    );
  }

  const result = await activateLicense(licenseKey);
  return Response.json(result, { status: result.ok ? 200 : result.status });
}
