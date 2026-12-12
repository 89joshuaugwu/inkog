import { getMessageType } from "@/lib/messageTypes";

export function requestedFormat() {
  if (typeof window === "undefined") return getMessageType();
  const key = new URLSearchParams(window.location.search).get("format");
  return getMessageType(key ?? undefined);
}

export function formatLink(path: string, key: string) {
  return key === "general" ? path : `${path}?format=${encodeURIComponent(key)}`;
}
