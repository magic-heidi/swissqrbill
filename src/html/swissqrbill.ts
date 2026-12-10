import { cleanData } from "swissqrbill:shared:cleaner.js";
import { ellipsis, fitTextToWidth, formatAddress, getLineCountOfText } from "swissqrbill:shared:text-layout.js";
import { translations } from "swissqrbill:shared:translations.js";
import { validateData } from "swissqrbill:shared:validator.js";
import {
  formatAmount,
  formatIBAN,
  formatReference,
  getReferenceType,
  mm2px,
  pt2mm,
  px2mm
} from "swissqrbill:utils";

import { escapeHTML } from "./escape.js";
import { renderQRCodeShapes } from "./swissqrcode.js";

import type { Creditor, Data, Debtor, HTMLOptions, Language, QRTheme } from "swissqrbill:types";


const SCISSORS_PATH = "M8.55299 18.3969C9.54465 17.5748 9.51074 16.0915 9.08357 14.9829L6.47473 8.02261C7.58167 5.9986 7.26467 3.99833 7.80373 3.99833C8.22582 3.99833 8.13259 4.38482 9.23105 4.32719C10.2854 4.27125 11.0652 3.1711 10.9957 2.13197C11.0025 1.09115 10.2041 0.0130391 9.1056 0.00456339C7.99867 -0.0734135 6.96972 0.858918 6.89683 1.95907C6.70527 3.24907 7.48674 5.53413 5.56613 6.60547C4.09305 5.80705 4.08797 4.38991 4.16255 3.10838C4.22358 2.04552 3.91845 0.76738 2.87424 0.260531C1.87241 -0.229367 0.446794 0.25036 0.139972 1.37594C-0.277034 2.51168 0.250156 4.07122 1.55541 4.34244C2.56233 4.55095 3.03528 3.83729 3.40143 4.1119C3.67774 4.31871 3.5167 5.62906 4.566 7.96667L1.908 15.5033C1.64356 16.456 1.65204 17.6206 2.58776 18.463L5.5424 10.6484L8.55299 18.3969ZM10.1634 2.87953C9.55143 3.97629 7.88849 3.88645 7.56641 2.74731C7.20704 1.71666 8.20887 0.397838 9.32767 0.726697C10.2447 0.919943 10.5821 2.12858 10.1634 2.87953ZM3.36753 2.927C2.94544 4.07122 1.00789 3.87797 0.746835 2.71341C0.479001 1.94042 0.8638 0.836881 1.77409 0.758904C2.88102 0.608036 3.87946 1.90821 3.36753 2.927Z";
const STROKE = "fill=\"none\" stroke=\"#000000\" stroke-width=\"0.2646\"";

// A block of text: a bold heading, followed by regular lines and optional extra markup.
type Section = [heading: string, lines: string[], extra?: string];


/**
 * The SwissQRBill class creates the Payment Part with the QR Code as a self-contained HTML fragment.
 * Text is rendered as HTML, graphics (QR code, outlines, scissors, corner marks) as inline SVG.
 * Only inline styles are used, so the output can be embedded anywhere (web pages, emails, HTML to PDF converters).
 *
 * @example
 * ```ts
 * const data = {
 *   amount: 1994.75,
 *   creditor: {
 *     account: "CH44 3199 9123 0008 8901 2",
 *     address: "Musterstrasse",
 *     buildingNumber: 7,
 *     city: "Musterstadt",
 *     country: "CH",
 *     name: "SwissQRBill",
 *     zip: 1234
 *   },
 *   currency: "CHF",
 *   debtor: {
 *     address: "Musterstrasse",
 *     buildingNumber: 1,
 *     city: "Musterstadt",
 *     country: "CH",
 *     name: "Peter Muster",
 *     zip: 1234
 *   },
 *   reference: "21 00000 00003 13947 14300 09017"
 * };
 *
 * const qrBill = new SwissQRBill(data);
 * const html = qrBill.toString();
 * ```
 */
export class SwissQRBill {

  private scissors: boolean = true;
  private separate: boolean = false;
  private outlines: boolean = true;
  private language: Language = "DE";
  private font: string = "Arial";
  private renderAdditionalInformation: boolean = true;
  private data: Data;
  private qrTheme: QRTheme | undefined;
  private _html: string;


  constructor(data: Data, options?: HTMLOptions) {

    // Clean data (remove line breaks and unnecessary white spaces)
    this.data = cleanData(data);

    // Validate data
    validateData(this.data);

    // Apply options
    this.language = options?.language ?? this.language;
    this.outlines = options?.outlines ?? this.outlines;
    this.font = options?.fontName ?? this.font;
    this.renderAdditionalInformation = options?.renderAdditionalInformation ?? this.renderAdditionalInformation;
    this.qrTheme = options?.qrTheme;

    if(options?.scissors !== undefined){
      this.scissors = options.scissors;
      this.separate = !options.scissors;
    }
    if(options?.separate !== undefined){
      this.separate = options.separate;
      this.scissors = !options.separate;
    }
    if(options?.scissors === false && options.separate === false){
      this.separate = false;
      this.scissors = false;
    }

    this._html = this._render();

  }


  /**
   * Outputs the QR-Bill as a self-contained HTML fragment string.
   *
   * @returns The HTML markup string.
   */
  public toString(): string {
    return this._html;
  }


  /**
   * Returns the total height of the rendered QR-Bill as a CSS length string (e.g. `"105mm"`).
   * The height is 110mm if the separation text is shown above the payment part, 105mm otherwise.
   *
   * @returns The height as a CSS length string in millimeters.
   */
  public get height(): string {
    return this.separate ? "110mm" : "105mm";
  }


  private _render(): string {

    const t = translations[this.language];
    const { amount, av1, av2, creditor, currency, debtor, reference } = this.data;
    const formattedAmount = amount !== undefined ? formatAmount(amount) : undefined;

    // Graphics: drawn in a single SVG covering the whole slip, using mm as unit
    const graphics: string[] = [];

    if(this.outlines){
      graphics.push(`<path d="M62 0V105${this.separate ? "M0 0H210" : ""}" ${STROKE} stroke-dasharray="0.7938"/>`);
    }
    if(this.scissors){
      graphics.push(`<path transform="translate(${62 - px2mm(5.25)} ${pt2mm(30)}) scale(${px2mm(1)})" d="${SCISSORS_PATH}" fill="#000000"/>`);
    }
    if(amount === undefined){
      graphics.push(corners(27, 68, 30, 10));
      graphics.push(corners(78, 68 + pt2mm(13), 40, 15));
    }
    graphics.push(`<g transform="translate(67 17)">${renderQRCodeShapes(this.data, 46, this.qrTheme)}</g>`);

    // Receipt
    const receiptAmountX = amount === undefined ? 13 : 22;
    const receipt = [
      text(0, "0mm", t.receipt, "font-size: 11pt; font-weight: bold;"),
      `<div style="position: absolute; left: 0; top: 7mm; width: 52mm;">${sections([
        [t.account, [formatIBAN(creditor.account), ...wrapAddress(creditor)]],
        reference !== undefined && [t.reference, [formatReference(reference)]],
        debtor !== undefined
          ? [t.payableBy, wrapAddress(debtor)]
          : [t.payableByName, [], cornersBox(52, 20)]
      ], 6, 8, 9)}</div>`,
      text(0, "63mm", t.currency, "font-size: 6pt; font-weight: bold;"),
      text(receiptAmountX, "63mm", t.amount, "font-size: 6pt; font-weight: bold;"),
      text(0, "calc(63mm + 9pt)", currency, "font-size: 8pt;"),
      formattedAmount !== undefined && text(receiptAmountX, "calc(63mm + 9pt)", formattedAmount, "font-size: 8pt;"),
      text(0, "80mm", t.acceptancePoint, "width: 52mm; text-align: right; font-size: 6pt; font-weight: bold;")
    ];

    // Payment part: title, amount and alternative schemes (QR code is part of the graphics)
    const alternativeSchemes = [av1, av2].filter(av => av !== undefined).map(av => {
      const [scheme, schemeData = ""] = av.split(/(\/.+)/);
      const truncatedData = av.length > 90 ? `${schemeData.substring(0, 87)}...` : schemeData;
      return `<div><b>${escapeHTML(scheme)}</b>${escapeHTML(truncatedData)}</div>`;
    });

    const paymentPart = [
      text(0, "0mm", t.paymentPart, "font-size: 11pt; font-weight: bold;"),
      text(0, "63mm", t.currency, "font-size: 8pt; font-weight: bold;"),
      text(22, "63mm", t.amount, "font-size: 8pt; font-weight: bold;"),
      text(0, "calc(63mm + 11pt)", currency, "font-size: 10pt;"),
      formattedAmount !== undefined && text(22, "calc(63mm + 11pt)", formattedAmount, "font-size: 10pt;"),
      alternativeSchemes.length > 0 &&
      `<div style="position: absolute; left: 0; top: 88mm; font-size: 7pt; line-height: 8pt;">${alternativeSchemes.join("")}</div>`
    ];

    // Payment part: information column
    const messageLines = this._getMessageLines();
    const information = sections([
      [t.account, [formatIBAN(creditor.account), ...wrapAddress(creditor, mm2px(87), "10pt")]],
      reference !== undefined && [t.reference, [formatReference(reference)]],
      messageLines.length > 0 && [t.additionalInformation, messageLines],
      debtor !== undefined
        ? [t.payableBy, wrapAddress(debtor, mm2px(87), "10pt")]
        : [t.payableByName, [], cornersBox(65, 25)]
    ], 8, 10, 11);

    const slip = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 105" style="position: absolute; left: 0; top: 0; width: 210mm; height: 105mm;">${graphics.join("")}</svg>`,
      `<div style="position: absolute; left: 5mm; top: 5mm; width: 52mm; height: 95mm;">${join(receipt)}</div>`,
      `<div style="position: absolute; left: 67mm; top: 5mm; width: 138mm; height: 95mm;">${join(paymentPart)}</div>`,
      `<div style="position: absolute; left: 118mm; top: 5mm; width: 87mm;">${information}</div>`
    ];

    const separationText = this.separate
      ? `<div style="height: 5mm; text-align: center; font-size: 11pt; line-height: 11pt;">${escapeHTML(t.separate)}</div>`
      : "";

    return `<div style="width: 210mm; background-color: #ffffff; color: #000000; font-family: ${escapeHTML(this.font)}; line-height: 1; white-space: pre;">${separationText}<div style="position: relative; height: 105mm;">${slip.join("")}</div></div>`;

  }


  // Lines for the "Additional information" section: message and additional information shortened to the available space.
  private _getMessageLines(): string[] {

    const { additionalInformation, message, reference } = this.data;
    const info = this.renderAdditionalInformation ? additionalInformation : undefined;
    const width = mm2px(87);
    const referenceType = getReferenceType(reference);
    const maxLines = referenceType === "QRR" || referenceType === "SCOR" ? 3 : 4;

    if(info === undefined){
      return message === undefined ? [] : fitTextToWidth(message, width, maxLines, "10pt");
    }

    const infoLineCount = getLineCountOfText(info, width, "10pt");
    const infoLines = fitTextToWidth(info, width, infoLineCount, "10pt");

    if(message === undefined){
      return infoLines;
    }

    // QRR and SCOR have 1 line for the message, otherwise the message gets the lines not used by the additional information
    const messageLines = maxLines === 3
      ? [ellipsis(message, width, "10pt")]
      : maxLines - infoLineCount > 0 ? fitTextToWidth(message, width, maxLines - infoLineCount, "10pt") : [];

    return [...messageLines, ...infoLines];

  }

}


function join(parts: (false | string)[]): string {
  return parts.filter(part => part !== false).join("");
}


function text(left: number, top: string, content: string, style: string): string {
  return `<div style="position: absolute; left: ${left}mm; top: ${top}; ${style}">${escapeHTML(content)}</div>`;
}


// Renders sections in flow layout. Each section is separated by one empty line.
function sections(items: (false | Section)[], headingSize: number, bodySize: number, lineHeight: number): string {
  return items
    .filter(item => item !== false)
    .map(([heading, lines, extra = ""], index) => {
      const margin = index > 0 ? ` margin-top: ${lineHeight}pt;` : "";
      const body = lines
        .filter(line => line !== "")
        .map(line => `<div style="font-size: ${bodySize}pt;">${escapeHTML(line)}</div>`)
        .join("");
      return `<div style="line-height: ${lineHeight}pt;${margin}"><div style="font-size: ${headingSize}pt; font-weight: bold;">${escapeHTML(heading)}</div>${body}${extra}</div>`;
    })
    .join("");
}


function wrapAddress(address: Creditor | Debtor, width = mm2px(52), size: "10pt" | "8pt" = "8pt"): string[] {
  return formatAddress(address).flatMap(line => fitTextToWidth(line, width, 2, size));
}


// Corner marks of an empty field, drawn at (x, y) with the given size in mm.
function corners(x: number, y: number, width: number, height: number): string {
  const l = 3;
  const right = x + width;
  const bottom = y + height;
  return `<path d="M${x} ${y + l}V${y}H${x + l}M${right - l} ${y}H${right}V${y + l}M${right} ${bottom - l}V${bottom}H${right - l}M${x + l} ${bottom}H${x}V${bottom - l}" ${STROKE}/>`;
}


// Corner marks as a block element, to be placed in the text flow.
function cornersBox(width: number, height: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" style="display: block; margin-top: 1mm; width: ${width}mm; height: ${height}mm; overflow: visible;">${corners(0, 0, width, height)}</svg>`;
}
