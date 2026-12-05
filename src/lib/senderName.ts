const key = "inkognito_sender_name";

export function readSenderName(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function rememberSenderName(name: string) {
  if (!name) return;
  try {
    window.localStorage.setItem(key, name);
  } catch {
    // Remembering a name is optional, even after a successful send.
  }
}
