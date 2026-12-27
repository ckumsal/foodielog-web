"use client";

import { Bookmark } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";

const key = "foodielog.saved.v1";
const eventName = "foodielog:saved";
let sessionOnly: string | undefined;

function read() {
  try {
    return sessionOnly ?? localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(eventName, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(eventName, update);
  };
}

function parse(value: string): Set<string> {
  try {
    return new Set(JSON.parse(value));
  } catch {
    return new Set();
  }
}

export function useSaved() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  return useMemo(() => parse(raw), [raw]);
}

function toggle(id: string) {
  const ids = parse(read());
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  const value = JSON.stringify([...ids]);
  try {
    localStorage.setItem(key, value);
    sessionOnly = undefined;
  } catch {
    sessionOnly = value;
  }
  window.dispatchEvent(new Event(eventName));
}

export function SaveButton({ id, name }: { id: string; name: string }) {
  const saved = useSaved().has(id);
  return (
    <button
      className="save"
      type="button"
      aria-label={"Save " + name}
      aria-pressed={saved}
      onClick={() => toggle(id)}
    >
      <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
