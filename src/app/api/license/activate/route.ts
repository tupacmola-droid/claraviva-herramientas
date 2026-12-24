import {
  MAX_LICENSE_KEY_LENGTH,
  licenseRateLimit,
  readBoundedString,
  readJsonBody,
} from "@/lib/http/rate-limit";
import { activateLicense } from "@/lib/license/verify";

export async function POST(request: Request) {
  const limited = licenseRateLimit(request, "activate");
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body) {
    return Response.json(
      { ok: false, error: "Petición no válida." },
      { status: 400 },
    );
  }

  const licenseKey = readBoundedString(body.licenseKey, MAX_LICENSE_KEY_LENGTH);
  if (!licenseKey) {
    return Response.json(
      { ok: false, error: "Introduce una clave de licencia válida." },
      { status: 400 },
    );
  }

  const result = await activateLicense(licenseKey);
  return Response.json(result, { status: result.ok ? 200 : result.status });
}
