/**
 * Link URL sanitization for the richtext field. Allows http, https, mailto, tel and relative
 * URLs only, so stored or pasted `javascript:`, `data:` and `vbscript:` links are rejected.
 */
export const ALLOWED_LINK_PROTOCOLS = ["http", "https", "mailto", "tel"];

// Browsers ignore whitespace and control characters inside a URL scheme ("java\tscript:"),
// so strip them before looking at the scheme.
const isIgnoredChar = (code: number) =>
  code <= 0x20 ||
  (code >= 0x7f && code <= 0x9f) ||
  code === 0xad ||
  (code >= 0x200b && code <= 0x200f) ||
  code === 0x2028 ||
  code === 0x2029 ||
  code === 0xfeff;

const stripIgnoredChars = (value: string) =>
  Array.from(value)
    .filter((char) => !isIgnoredChar(char.charCodeAt(0)))
    .join("");

export function isSafeUri(uri: string | null | undefined): boolean {
  if (typeof uri !== "string") return false;

  const normalized = stripIgnoredChars(uri);

  if (!normalized) return false;

  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(normalized);

  // No scheme: relative URL, fragment or query
  if (!scheme) return true;

  return ALLOWED_LINK_PROTOCOLS.includes(scheme[1].toLowerCase());
}
