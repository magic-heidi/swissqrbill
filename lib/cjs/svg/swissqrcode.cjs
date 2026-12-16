"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const svgEngine = require("svg-engine");
const qrCode = require("../shared/qr-code.cjs");
const qrTheme = require("../shared/qr-theme.cjs");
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
    this.instance = new svgEngine.SVG();
    this.instance.width(`${size}mm`);
    this.instance.height(`${size}mm`);
    this.instance.viewBox(0, 0, size, size);
    const resolvedTheme = qrTheme.QRTheme.resolve(theme);
    const qrCodePath = qrCode.renderQRCodePath(data);
    this.instance.addPath(qrCodePath.d).fill(resolvedTheme.moduleColor).attr("transform", `scale(${size / qrCodePath.moduleCount})`);
    qrCode.renderSwissCross(size, (xPos, yPos, width, height, fillColor) => {
      this.instance.addRect(xPos, yPos, width, height).fill(fillColor);
    }, resolvedTheme);
  }
  /**
   * Outputs the SVG as a string.
   *
   * @returns The outerHTML of the SVG element.
   */
  toString() {
    return this.instance.outerHTML;
  }
  /**
   * Returns the SVG element.
   *
   * @returns The SVG element.
   */
  get element() {
    return this.instance.element;
  }
}
exports.SwissQRCode = SwissQRCode;
