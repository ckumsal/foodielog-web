import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/source-serif-4/standard.css";
import "@fontsource-variable/source-serif-4/standard-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://foodielog.app"),
  title: "FoodieLog | Find your next favorite dish",
  description:
    "Search dishes, explore restaurants on the map, and save favorites from the FoodieLog community.",
  applicationName: "FoodieLog",
  manifest: "/site.webmanifest",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "FoodieLog | Find your next favorite dish",
    description:
      "Search dishes, explore restaurants on the map, and save favorites from the FoodieLog community.",
    url: "https://foodielog.app",
    siteName: "FoodieLog",
    images: [
      {
        url: "/pappardelle.webp",
        width: 2172,
        height: 724,
        alt: "Pappardelle with basil and ragù",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FoodieLog | Find your next favorite dish",
    description:
      "Search dishes, explore restaurants on the map, and save favorites from the FoodieLog community.",
    images: ["/pappardelle.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer className="site-footer wrap">
          <span>© {new Date().getFullYear()} FoodieLog</span>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/support">Support</Link>
        </footer>
      </body>
    </html>
  );
}
