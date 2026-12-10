"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
function escapeHTML(value) {
  return value.replace(/["&'<>]/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return char;
    }
  });
}
exports.escapeHTML = escapeHTML;
