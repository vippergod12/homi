import { getHomeBundle } from "@/lib/data";
import { ok, serverError } from "@/lib/server/http";

export const revalidate = 60;

export async function GET() {
  try {
    const data = await getHomeBundle();
    return ok(data);
  } catch (err) {
    return serverError(err);
  }
}
