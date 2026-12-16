"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const qrCode = require("../shared/qr-code.cjs");
const qrTheme = require("../shared/qr-theme.cjs");
const escape = require("./escape.cjs");
class SwissQRCode {
  /**
   * Creates a Swiss QR Code.
   *
   * @param data The data to be encoded in the QR code.
   * @param size The size of the QR code in mm.
   * @param theme Colors used to render the QR code.
   * @throws { ValidationError } Throws an error if the data is invalid.
   */
  constructor(data, size = 46, theme) {
    this._svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" style="display: block; width: ${size}mm; height: ${size}mm;">${renderQRCodeShapes(data, size, theme)}</svg>`;
  }
  /**
   * Outputs the QR Code SVG as a string.
   *
   * @returns The SVG markup string.
   */
  toString() {
    return this._svg;
  }
}
function renderQRCodeShapes(data, size, theme) {
  const resolvedTheme = qrTheme.QRTheme.resolve(theme);
  const qrCodePath = qrCode.renderQRCodePath(data);
  const shapes = [`<path d="${qrCodePath.d}" fill="${escape.escapeHTML(resolvedTheme.moduleColor)}" transform="scale(${size / qrCodePath.moduleCount})"/>`];
  const rect = (x, y, width, height, fill) => shapes.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${escape.escapeHTML(fill)}"/>`);
  qrCode.renderSwissCross(size, rect, resolvedTheme);
  return shapes.join("");
}
exports.SwissQRCode = SwissQRCode;
exports.renderQRCodeShapes = renderQRCodeShapes;
