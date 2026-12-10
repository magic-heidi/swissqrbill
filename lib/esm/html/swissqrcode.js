import { renderQRCode, renderSwissCross } from "../shared/qr-code.js";
import { QRTheme } from "../shared/qr-theme.js";
import { escapeHTML } from "./escape.js";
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
  const resolvedTheme = QRTheme.resolve(theme);
  const rects = [];
  const rect = (x, y, width, height, fill) => rects.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${escapeHTML(fill)}"/>`);
  renderQRCode(data, size, (x, y, blockSize) => rect(x, y, blockSize, blockSize, resolvedTheme.moduleColor));
  renderSwissCross(size, rect, resolvedTheme);
  return rects.join("");
}
export {
  SwissQRCode,
  renderQRCodeShapes
};
