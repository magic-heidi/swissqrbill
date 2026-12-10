/**
 * Escapes HTML special characters (`&`, `<`, `>`, `"`, `'`) to prevent XSS when
 * interpolating untrusted data into HTML text or attribute values.
 *
 * @param value The raw string to escape.
 * @returns The HTML-escaped string.
 */
export function escapeHTML(value: string): string {
  return value.replace(/["&'<>]/g, char => {
    switch (char){
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "\"":
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return char;
    }
  });
}
