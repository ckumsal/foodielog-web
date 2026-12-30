import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";

// Keep the printable source independent of the installable phone UI.
export async function GET() {
  const guide = await readFile(join(process.cwd(), "src/app/japan/itinerary.html"), "utf8");
  const head = `
    <meta name="theme-color" content="#103e40">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="Japonya">
    <link rel="apple-touch-icon" href="/japan-kit/icon-180.png">
    <link rel="manifest" href="/japan-kit/site.webmanifest">
    <link rel="stylesheet" href="/japan-kit/guide.css">
    <script defer src="/japan-kit/lines.js"></script>
    <script defer src="/japan-kit/guide.js"></script>`;
  const html = guide
    .replace(/(<img\b[^>]*?)\ssrc="(https?:[^"]+)"/g, '$1 data-jphoto="$2"')
    .replace("</head>", head + "</head>");
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow, noarchive, noimageindex",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
