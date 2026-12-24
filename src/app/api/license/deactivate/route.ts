import {
  MAX_INSTANCE_ID_LENGTH,
  MAX_LICENSE_KEY_LENGTH,
  licenseRateLimit,
  readBoundedString,
  readJsonBody,
} from "@/lib/http/rate-limit";
import { deactivateLicense } from "@/lib/license/verify";

export async function POST(request: Request) {
  const limited = licenseRateLimit(request, "deactivate");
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

  const instanceId =
    body.instanceId == null || body.instanceId === ""
      ? null
      : readBoundedString(body.instanceId, MAX_INSTANCE_ID_LENGTH);
  if (body.instanceId && !instanceId) {
    return Response.json(
      { ok: false, error: "Petición no válida." },
      { status: 400 },
    );
  }

  const result = await deactivateLicense(licenseKey, instanceId);
  return Response.json(result, { status: result.ok ? 200 : result.status });
}
