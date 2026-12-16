"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const cleaner = require("../shared/cleaner.cjs");
const textLayout = require("../shared/text-layout.cjs");
const translations = require("../shared/translations.cjs");
const validator = require("../shared/validator.cjs");
const utils = require("../shared/utils.cjs");
const escape = require("./escape.cjs");
const swissqrcode = require("./swissqrcode.cjs");
const SCISSORS_PATH = "M8.55299 18.3969C9.54465 17.5748 9.51074 16.0915 9.08357 14.9829L6.47473 8.02261C7.58167 5.9986 7.26467 3.99833 7.80373 3.99833C8.22582 3.99833 8.13259 4.38482 9.23105 4.32719C10.2854 4.27125 11.0652 3.1711 10.9957 2.13197C11.0025 1.09115 10.2041 0.0130391 9.1056 0.00456339C7.99867 -0.0734135 6.96972 0.858918 6.89683 1.95907C6.70527 3.24907 7.48674 5.53413 5.56613 6.60547C4.09305 5.80705 4.08797 4.38991 4.16255 3.10838C4.22358 2.04552 3.91845 0.76738 2.87424 0.260531C1.87241 -0.229367 0.446794 0.25036 0.139972 1.37594C-0.277034 2.51168 0.250156 4.07122 1.55541 4.34244C2.56233 4.55095 3.03528 3.83729 3.40143 4.1119C3.67774 4.31871 3.5167 5.62906 4.566 7.96667L1.908 15.5033C1.64356 16.456 1.65204 17.6206 2.58776 18.463L5.5424 10.6484L8.55299 18.3969ZM10.1634 2.87953C9.55143 3.97629 7.88849 3.88645 7.56641 2.74731C7.20704 1.71666 8.20887 0.397838 9.32767 0.726697C10.2447 0.919943 10.5821 2.12858 10.1634 2.87953ZM3.36753 2.927C2.94544 4.07122 1.00789 3.87797 0.746835 2.71341C0.479001 1.94042 0.8638 0.836881 1.77409 0.758904C2.88102 0.608036 3.87946 1.90821 3.36753 2.927Z";
const STROKE = 'fill="none" stroke="#000000" stroke-width="0.2646"';
class SwissQRBill {
  constructor(data, options) {
    var _a, _b, _c, _d;
    this.scissors = true;
    this.separate = false;
    this.outlines = true;
    this.language = "DE";
    this.font = "Arial";
    this.renderAdditionalInformation = true;
    this.data = cleaner.cleanData(data);
    validator.validateData(this.data);
    this.language = (_a = options == null ? void 0 : options.language) != null ? _a : this.language;
    this.outlines = (_b = options == null ? void 0 : options.outlines) != null ? _b : this.outlines;
    this.font = (_c = options == null ? void 0 : options.fontName) != null ? _c : this.font;
    this.renderAdditionalInformation = (_d = options == null ? void 0 : options.renderAdditionalInformation) != null ? _d : this.renderAdditionalInformation;
    this.qrTheme = options == null ? void 0 : options.qrTheme;
    if ((options == null ? void 0 : options.scissors) !== void 0) {
      this.scissors = options.scissors;
      this.separate = !options.scissors;
    }
    if ((options == null ? void 0 : options.separate) !== void 0) {
      this.separate = options.separate;
      this.scissors = !options.separate;
    }
    if ((options == null ? void 0 : options.scissors) === false && options.separate === false) {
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
  toString() {
    return this._html;
  }
  /**
   * Returns the total height of the rendered QR-Bill as a CSS length string (e.g. `"105mm"`).
   * The height is 110mm if the separation text is shown above the payment part, 105mm otherwise.
   *
   * @returns The height as a CSS length string in millimeters.
   */
  get height() {
    return this.separate ? "110mm" : "105mm";
  }
  _render() {
    const t = translations.translations[this.language];
    const { amount, av1, av2, creditor, currency, debtor, reference } = this.data;
    const formattedAmount = amount !== void 0 ? utils.formatAmount(amount) : void 0;
    const graphics = [];
    if (this.outlines) {
      graphics.push(`<path d="M62 0V105${this.separate ? "M0 0H210" : ""}" ${STROKE} stroke-dasharray="0.7938"/>`);
    }
    if (this.scissors) {
      graphics.push(`<path transform="translate(${62 - utils.px2mm(5.25)} ${utils.pt2mm(30)}) scale(${utils.px2mm(1)})" d="${SCISSORS_PATH}" fill="#000000"/>`);
    }
    if (amount === void 0) {
      graphics.push(corners(27, 68, 30, 10));
      graphics.push(corners(78, 68 + utils.pt2mm(13), 40, 15));
    }
    graphics.push(`<g transform="translate(67 17)">${swissqrcode.renderQRCodeShapes(this.data, 46, this.qrTheme)}</g>`);
    const receiptAmountX = amount === void 0 ? 13 : 22;
    const receipt = [
      text(0, "0mm", t.receipt, "font-size: 11pt; font-weight: bold;"),
      `<div style="position: absolute; left: 0; top: 7mm; width: 52mm;">${sections([
        [t.account, [utils.formatIBAN(creditor.account), ...wrapAddress(creditor)]],
        reference !== void 0 && [t.reference, [utils.formatReference(reference)]],
        debtor !== void 0 ? [t.payableBy, wrapAddress(debtor)] : [t.payableByName, [], cornersBox(52, 20)]
      ], 6, 8, 9)}</div>`,
      text(0, "63mm", t.currency, "font-size: 6pt; font-weight: bold;"),
      text(receiptAmountX, "63mm", t.amount, "font-size: 6pt; font-weight: bold;"),
      text(0, "calc(63mm + 9pt)", currency, "font-size: 8pt;"),
      formattedAmount !== void 0 && text(receiptAmountX, "calc(63mm + 9pt)", formattedAmount, "font-size: 8pt;"),
      text(0, "80mm", t.acceptancePoint, "width: 52mm; text-align: right; font-size: 6pt; font-weight: bold;")
    ];
    const alternativeSchemes = [av1, av2].filter((av) => av !== void 0).map((av) => {
      const [scheme, schemeData = ""] = av.split(/(\/.+)/);
      const truncatedData = av.length > 90 ? `${schemeData.substring(0, 87)}...` : schemeData;
      return `<div><b>${escape.escapeHTML(scheme)}</b>${escape.escapeHTML(truncatedData)}</div>`;
    });
    const paymentPart = [
      text(0, "0mm", t.paymentPart, "font-size: 11pt; font-weight: bold;"),
      text(0, "63mm", t.currency, "font-size: 8pt; font-weight: bold;"),
      text(22, "63mm", t.amount, "font-size: 8pt; font-weight: bold;"),
      text(0, "calc(63mm + 11pt)", currency, "font-size: 10pt;"),
      formattedAmount !== void 0 && text(22, "calc(63mm + 11pt)", formattedAmount, "font-size: 10pt;"),
      alternativeSchemes.length > 0 && `<div style="position: absolute; left: 0; top: 88mm; font-size: 7pt; line-height: 8pt;">${alternativeSchemes.join("")}</div>`
    ];
    const messageLines = this._getMessageLines();
    const information = sections([
      [t.account, [utils.formatIBAN(creditor.account), ...wrapAddress(creditor, utils.mm2px(87), "10pt")]],
      reference !== void 0 && [t.reference, [utils.formatReference(reference)]],
      messageLines.length > 0 && [t.additionalInformation, messageLines],
      debtor !== void 0 ? [t.payableBy, wrapAddress(debtor, utils.mm2px(87), "10pt")] : [t.payableByName, [], cornersBox(65, 25)]
    ], 8, 10, 11);
    const slip = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 105" style="position: absolute; left: 0; top: 0; width: 210mm; height: 105mm;">${graphics.join("")}</svg>`,
      `<div style="position: absolute; left: 5mm; top: 5mm; width: 52mm; height: 95mm;">${join(receipt)}</div>`,
      `<div style="position: absolute; left: 67mm; top: 5mm; width: 138mm; height: 95mm;">${join(paymentPart)}</div>`,
      `<div style="position: absolute; left: 118mm; top: 5mm; width: 87mm;">${information}</div>`
    ];
    const separationText = this.separate ? `<div style="height: 5mm; text-align: center; font-size: 11pt; line-height: 11pt;">${escape.escapeHTML(t.separate)}</div>` : "";
    return `<div style="width: 210mm; background-color: #ffffff; color: #000000; font-family: ${escape.escapeHTML(this.font)}; line-height: 1; white-space: pre;">${separationText}<div style="position: relative; height: 105mm;">${slip.join("")}</div></div>`;
  }
  // Lines for the "Additional information" section: message and additional information shortened to the available space.
  _getMessageLines() {
    const { additionalInformation, message, reference } = this.data;
    const info = this.renderAdditionalInformation ? additionalInformation : void 0;
    const width = utils.mm2px(87);
    const referenceType = utils.getReferenceType(reference);
    const maxLines = referenceType === "QRR" || referenceType === "SCOR" ? 3 : 4;
    if (info === void 0) {
      return message === void 0 ? [] : textLayout.fitTextToWidth(message, width, maxLines, "10pt");
    }
    const infoLineCount = textLayout.getLineCountOfText(info, width, "10pt");
    const infoLines = textLayout.fitTextToWidth(info, width, infoLineCount, "10pt");
    if (message === void 0) {
      return infoLines;
    }
    const messageLines = maxLines === 3 ? [textLayout.ellipsis(message, width, "10pt")] : maxLines - infoLineCount > 0 ? textLayout.fitTextToWidth(message, width, maxLines - infoLineCount, "10pt") : [];
    return [...messageLines, ...infoLines];
  }
}
function join(parts) {
  return parts.filter((part) => part !== false).join("");
}
function text(left, top, content, style) {
  return `<div style="position: absolute; left: ${left}mm; top: ${top}; ${style}">${escape.escapeHTML(content)}</div>`;
}
function sections(items, headingSize, bodySize, lineHeight) {
  return items.filter((item) => item !== false).map(([heading, lines, extra = ""], index) => {
    const margin = index > 0 ? ` margin-top: ${lineHeight}pt;` : "";
    const body = lines.filter((line) => line !== "").map((line) => `<div style="font-size: ${bodySize}pt;">${escape.escapeHTML(line)}</div>`).join("");
    return `<div style="line-height: ${lineHeight}pt;${margin}"><div style="font-size: ${headingSize}pt; font-weight: bold;">${escape.escapeHTML(heading)}</div>${body}${extra}</div>`;
  }).join("");
}
function wrapAddress(address, width = utils.mm2px(52), size = "8pt") {
  return textLayout.formatAddress(address).flatMap((line) => textLayout.fitTextToWidth(line, width, 2, size));
}
function corners(x, y, width, height) {
  const l = 3;
  const right = x + width;
  const bottom = y + height;
  return `<path d="M${x} ${y + l}V${y}H${x + l}M${right - l} ${y}H${right}V${y + l}M${right} ${bottom - l}V${bottom}H${right - l}M${x + l} ${bottom}H${x}V${bottom - l}" ${STROKE}/>`;
}
function cornersBox(width, height) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" style="display: block; margin-top: 1mm; width: ${width}mm; height: ${height}mm; overflow: visible;">${corners(0, 0, width, height)}</svg>`;
}
exports.SwissQRBill = SwissQRBill;
