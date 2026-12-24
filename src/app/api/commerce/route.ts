import { getPublicCommerceConfig } from "@/config/commerce";

export async function GET() {
  return Response.json(getPublicCommerceConfig());
}
