import { buildSiteJson } from "@/content/corpus";

export const dynamic = "force-static";

export async function GET() {
  return Response.json(await buildSiteJson());
}
