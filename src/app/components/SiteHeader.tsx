"use client";

import Link from "next/link";
import { Bookmark, Compass, Map } from "lucide-react";

import { appStoreURL } from "@/lib/appStore";

const views = [
  { key: "explore", label: "Explore", Icon: Compass },
  { key: "map", label: "Map", Icon: Map },
  { key: "saved", label: "Saved", Icon: Bookmark },
] as const;

export type View = (typeof views)[number]["key"];

export default function SiteHeader({
  active,
  onNavigate,
}: {
  active?: View;
  onNavigate?: (view: View, clear?: boolean) => void;
}) {
  return (
    <header className="site-header wrap">
      <Link
        href="/"
        onNavigate={
          onNavigate
            ? (event) => {
                event.preventDefault();
                onNavigate("explore", true);
              }
            : undefined
        }
        className="brand"
        aria-label="FoodieLog home"
      >
        <svg viewBox="0 0 36 42" width="36" height="42" aria-hidden="true">
          <path fill="var(--accent)" d="M18 41C15 41 1 26 1 17a17 17 0 0 1 34 0c0 9-14 24-17 24Z" />
          <path
            fill="white"
            d="M11.4 8a1.1 1.1 0 0 1 2.2 0l.4 7a1.05 1.05 0 0 0 2.1 0l.5-7a1.4 1.4 0 0 1 2.8 0l.5 7a1.05 1.05 0 0 0 2.1 0l.4-7a1.1 1.1 0 0 1 2.2 0l.5 7.2c.3 3.7-1 5.1-3.8 6.6-1 .5-1.3 1-1.3 2.4l.4 6.3a2.4 2.4 0 1 1-4.8 0l.4-6.3c0-1.4-.3-1.9-1.3-2.4-2.8-1.5-4.1-2.9-3.8-6.6Z"
          />
        </svg>
        FoodieLog
      </Link>
      <nav aria-label="Main navigation">
        {views.map(({ key, label, Icon }) => (
          <Link
            key={key}
            href={key === "explore" ? "/" : "/?view=" + key}
            prefetch={false}
            aria-current={active === key ? "page" : undefined}
            onNavigate={
              onNavigate
                ? (event) => {
                    event.preventDefault();
                    onNavigate(key);
                  }
                : undefined
            }
          >
            <Icon size={19} />
            {label}
          </Link>
        ))}
      </nav>
      <a className="button download" href={appStoreURL}>
        <svg width="18" height="21" viewBox="0 0 20 24" fill="currentColor" aria-hidden="true">
          <path d="M16.63 12.7c.03 3.55 3.12 4.73 3.16 4.75-.03.08-.5 1.69-1.63 3.35-.98 1.43-2 2.86-3.6 2.89-1.59.03-2.11-.94-3.93-.94-1.82 0-2.4.91-3.9.97-1.55.06-2.74-1.55-3.73-2.98C.98 17.82-.56 12.5 1.49 8.91a5.8 5.8 0 0 1 4.92-2.98c1.54-.03 2.99 1.03 3.93 1.03.93 0 2.69-1.27 4.53-1.08.77.03 2.94.31 4.34 2.37-.11.07-2.61 1.53-2.58 4.45ZM13.65 3.95C14.47 2.95 15.03 1.56 14.88.17c-1.18.05-2.61.78-3.46 1.77-.76.88-1.43 2.29-1.25 3.65 1.31.1 2.65-.66 3.48-1.64Z" />
        </svg>
        Get the app
      </a>
    </header>
  );
}
