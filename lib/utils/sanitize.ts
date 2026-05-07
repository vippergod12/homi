import DOMPurify from "isomorphic-dompurify";

/**
 * Sanitize HTML content trước khi:
 *  - Lưu vào DB (POST/PUT từ admin)
 *  - Render trên trang public qua dangerouslySetInnerHTML
 *
 * Whitelist các tag formatting cơ bản đủ cho mô tả căn hộ.
 */
export function sanitizeRichText(input: string | null | undefined): string {
  if (!input) return "";
  const trimmed = input.trim();
  if (!trimmed) return "";
  return DOMPurify.sanitize(trimmed, {
    ALLOWED_TAGS: [
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "h2",
      "h3",
      "ul",
      "ol",
      "li",
      "blockquote",
      "a",
      "span",
    ],
    ALLOWED_ATTR: ["href", "target", "rel", "style"],
    ALLOWED_URI_REGEXP:
      /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
  });
}
