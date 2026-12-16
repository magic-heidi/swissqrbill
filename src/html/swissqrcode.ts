import { renderQRCodePath, renderSwissCross } from "swissqrbill:shared:qr-code.js";
import { QRTheme } from "swissqrbill:shared:qr-theme.js";

import { escapeHTML } from "./escape.js";

import type { ValidationError } from "swissqrbill:errors";
import type { Data } from "swissqrbill:types";


/**
 * Renders a Swiss QR Code as a self-contained inline SVG string without DOM dependencies.
 */
export class SwissQRCode {

  private _svg: string;

  /**
   * Creates a Swiss QR Code.
   *
   * @param data The data to be encoded in the QR code.
   * @param size The size of the QR code in mm.
   * @param theme Colors used to render the QR code.
   * @throws { ValidationError } Throws an error if the data is invalid.
   */
  constructor(data: Data, size: number = 46, theme?: QRTheme) {
    this._svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" style="display: block; width: ${size}mm; height: ${size}mm;">${renderQRCodeShapes(data, size, theme)}</svg>`;
  }


  /**
   * Outputs the QR Code SVG as a string.
   *
   * @returns The SVG markup string.
   */
  public toString(): string {
    return this._svg;
  }

}


/**
 * Renders the QR code modules as a single SVG `<path>` and the swiss cross as SVG `<rect>` elements in a coordinate system of `size` × `size` (mm).
 *
 * @internal
 */
export function renderQRCodeShapes(data: Data, size: number, theme?: QRTheme): string {

  const resolvedTheme = QRTheme.resolve(theme);
  const qrCodePath = renderQRCodePath(data);
  const shapes: string[] = [`<path d="${qrCodePath.d}" fill="${escapeHTML(resolvedTheme.moduleColor)}" transform="scale(${size / qrCodePath.moduleCount})"/>`];
  const rect = (x: number, y: number, width: number, height: number, fill: string) => shapes.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${escapeHTML(fill)}"/>`);

  renderSwissCross(size, rect, resolvedTheme);

  return shapes.join("");

}
