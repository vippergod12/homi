import { getHeroApartments } from "@/lib/data";
import { ok, serverError } from "@/lib/server/http";

export const revalidate = 60;

export async function GET() {
  try {
    const data = await getHeroApartments(5);
    return ok(data);
  } catch (err) {
    return serverError(err);
  }
}
