/**
 * Escapes HTML special characters (`&`, `<`, `>`, `"`, `'`) to prevent XSS when
 * interpolating untrusted data into HTML text or attribute values.
 *
 * @param value The raw string to escape.
 * @returns The HTML-escaped string.
 */
export declare function escapeHTML(value: string): string;
