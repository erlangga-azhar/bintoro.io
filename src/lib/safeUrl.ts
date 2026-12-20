const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const CONTROL_AND_HTML_RE = /[<>"'`&\u0000-\u001F\u007F]/g;

export const ALLOWED_AVATAR_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export const MAX_AVATAR_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_REMOTE_AVATAR_LEN = 131072; // 128 KB

/**
 * Validates that an avatar URL is strictly https:// or a safe raster base64 data URI.
 * Rejects svg+xml, javascript:, data:text/html, http:, and attribute-breakout chars.
 */
export function isSafeAvatarUrl(value: unknown, maxLen = MAX_REMOTE_AVATAR_LEN): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > maxLen) {
    return false;
  }
  if (/[\s"'<>]/.test(value)) {
    return false;
  }
  if (SAFE_DATA_IMAGE_RE.test(value)) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Returns the trimmed avatar URL if safe, otherwise an empty string.
 */
export function sanitizeAvatarUrl(value: unknown, maxLen = MAX_REMOTE_AVATAR_LEN): string {
  return isSafeAvatarUrl(value, maxLen) ? value : "";
}

/**
 * Strips HTML-significant and control characters from a player name and clamps to 15 chars.
 */
export function sanitizePlayerName(value: unknown, fallback = "Pengembara"): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(CONTROL_AND_HTML_RE, "").trim().slice(0, 15);
  return cleaned.length > 0 ? cleaned : fallback;
}
