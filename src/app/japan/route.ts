import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";

// Serve the standalone itinerary without loading the FoodieLog app shell.
export async function GET() {
  const guide = await readFile(
    join(process.cwd(), "src/app/japan/itinerary.html"),
    "utf8",
  );
  return new Response(guide, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow, noarchive, noimageindex",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
