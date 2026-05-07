import sanitizeHtml from "sanitize-html";

/**
 * Sanitize HTML content trước khi:
 *  - Lưu vào DB (POST/PUT từ admin)
 *  - Render trên trang public qua dangerouslySetInnerHTML
 *
 * Whitelist các tag formatting cơ bản đủ cho mô tả căn hộ.
 *
 * Đã chuyển từ isomorphic-dompurify → sanitize-html: pure JS, không cần
 * jsdom → bundle nhẹ + chạy ổn định trên Vercel serverless functions.
 */
export function sanitizeRichText(input: string | null | undefined): string {
  if (!input) return "";
  const trimmed = input.trim();
  if (!trimmed) return "";
  return sanitizeHtml(trimmed, {
    allowedTags: [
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
    allowedAttributes: {
      a: ["href", "target", "rel"],
      "*": ["style"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: {
      a: ["http", "https", "mailto", "tel"],
    },
    // Bắt buộc rel="noopener noreferrer" cho link target=_blank để bảo mật
    transformTags: {
      a: (tagName, attribs) => {
        const out: Record<string, string> = { ...attribs };
        if (out.target === "_blank") {
          out.rel = "noopener noreferrer";
        }
        return { tagName, attribs: out };
      },
    },
    // Chỉ allow style đơn giản (không cho expression, javascript:, url(), v.v.)
    allowedStyles: {
      "*": {
        "text-align": [/^(left|right|center|justify)$/],
        "font-weight": [/^(normal|bold|600|700)$/],
        "font-style": [/^(normal|italic)$/],
      },
    },
  });
}
