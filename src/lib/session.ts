export function generateSessionId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getLocalSessionId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("bunny_session_id");
}

export function setLocalSessionId(id: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("bunny_session_id", id);
}

export function clearLocalSessionId(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("bunny_session_id");
}

export function detectDeviceInfo(): string {
  if (typeof navigator === "undefined") return "Unknown Device";
  const ua = navigator.userAgent;

  let os = "Unknown OS";
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Mac OS X/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "Browser";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = "Chrome";
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = "Safari";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";

  return `${os} • ${browser}`;
}

export async function detectLocationInfo(): Promise<string> {
  const tz =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "";
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch("https://ipapi.co/json/", {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      const parts = [data.city, data.country_name].filter(Boolean);
      if (parts.length > 0) return parts.join(", ");
    }
  } catch {
    // Fallback to timezone if network/adblocker blocks geo lookup
  }
  return tz || "Unknown Location";
}
