import { getPublicCommerceConfig } from "@/config/commerce";
import { commerceRateLimit } from "@/lib/http/rate-limit";

export async function GET(request: Request) {
  const limited = commerceRateLimit(request);
  if (limited) return limited;
  return Response.json(getPublicCommerceConfig());
}
