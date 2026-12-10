"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const svgEngine = require("svg-engine");
const cleaner = require("../shared/cleaner.cjs");
const textLayout = require("../shared/text-layout.cjs");
const translations = require("../shared/translations.cjs");
const validator = require("../shared/validator.cjs");
const swissqrcode = require("./swissqrcode.cjs");
const utils = require("../shared/utils.cjs");
class SwissQRBill {
  constructor(data, options) {
    this.scissors = true;
    this.outlines = true;
    this.language = "DE";
    this.font = "Arial";
    this.renderAdditionalInformation = true;
    this.data = data;
    this.data = cleaner.cleanData(this.data);
    validator.validateData(this.data);
    this.language = (options == null ? void 0 : options.language) !== void 0 ? options.language : this.language;
    this.outlines = (options == null ? void 0 : options.outlines) !== void 0 ? options.outlines : this.outlines;
    this.font = (options == null ? void 0 : options.fontName) !== void 0 ? options.fontName : this.font;
    this.scissors = (options == null ? void 0 : options.scissors) !== void 0 ? options.scissors : this.scissors;
    this.renderAdditionalInformation = (options == null ? void 0 : options.renderAdditionalInformation) !== void 0 ? options.renderAdditionalInformation : this.renderAdditionalInformation;
    this.qrTheme = options == null ? void 0 : options.qrTheme;
    this.instance = new svgEngine.SVG();
    this.instance.width("210mm");
    this.instance.height("105mm");
    this._render();
  }
  /**
   * Outputs the SVG as a string.
   *
   * @returns The outerHTML of the SVG.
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
  _render() {
    const formattedCreditorAddress = textLayout.formatAddress(this.data.creditor);
    let receiptLineCount = 0;
    let paymentPartLineCount = 0;
    this.instance.addRect(0, 0, "100%", "100%").fill("#fff");
    if (this.outlines) {
      this.instance.addLine("62mm", "0mm", "62mm", "105mm").stroke(1, "dashed", "black");
    }
    if (this.scissors) {
      const scissorsCenter = "M8.55299 18.3969C9.54465 17.5748 9.51074 16.0915 9.08357 14.9829L6.47473 8.02261C7.58167 5.9986 7.26467 3.99833 7.80373 3.99833C8.22582 3.99833 8.13259 4.38482 9.23105 4.32719C10.2854 4.27125 11.0652 3.1711 10.9957 2.13197C11.0025 1.09115 10.2041 0.0130391 9.1056 0.00456339C7.99867 -0.0734135 6.96972 0.858918 6.89683 1.95907C6.70527 3.24907 7.48674 5.53413 5.56613 6.60547C4.09305 5.80705 4.08797 4.38991 4.16255 3.10838C4.22358 2.04552 3.91845 0.76738 2.87424 0.260531C1.87241 -0.229367 0.446794 0.25036 0.139972 1.37594C-0.277034 2.51168 0.250156 4.07122 1.55541 4.34244C2.56233 4.55095 3.03528 3.83729 3.40143 4.1119C3.67774 4.31871 3.5167 5.62906 4.566 7.96667L1.908 15.5033C1.64356 16.456 1.65204 17.6206 2.58776 18.463L5.5424 10.6484L8.55299 18.3969ZM10.1634 2.87953C9.55143 3.97629 7.88849 3.88645 7.56641 2.74731C7.20704 1.71666 8.20887 0.397838 9.32767 0.726697C10.2447 0.919943 10.5821 2.12858 10.1634 2.87953ZM3.36753 2.927C2.94544 4.07122 1.00789 3.87797 0.746835 2.71341C0.479001 1.94042 0.8638 0.836881 1.77409 0.758904C2.88102 0.608036 3.87946 1.90821 3.36753 2.927Z";
      const scissorsSVG = this.instance.addSVG("11px", "19px").x(utils.mm2px(62) - 5.25).y("30pt");
      scissorsSVG.addPath(scissorsCenter).fill("black");
    }
    const receiptContainer = this.instance.addSVG().x("5mm").y("5mm");
    const receiptTextContainer = receiptContainer.addText();
    receiptTextContainer.addTSpan(translations.translations[this.language].receipt).x(0).y(0).dy("11pt").fontFamily(this.font).fontWeight("bold").fontSize("11pt");
    receiptTextContainer.addTSpan(translations.translations[this.language].account).x(0).y("7mm").dy("9pt").fontFamily(this.font).fontWeight("bold").fontSize("6pt");
    receiptTextContainer.addTSpan(utils.formatIBAN(this.data.creditor.account)).x(0).dy("9pt").fontFamily(this.font).fontWeight("normal").fontSize("8pt");
    receiptLineCount++;
    let receiptCreditorAddressLines = [];
    for (const line of formattedCreditorAddress) {
      const messageLines = textLayout.fitTextToWidth(line, utils.mm2px(52), 2, "8pt");
      receiptCreditorAddressLines = [...receiptCreditorAddressLines, ...messageLines];
    }
    for (const line of receiptCreditorAddressLines) {
      receiptLineCount++;
      receiptTextContainer.addTSpan(line).x(0).dy("9pt").fontFamily(this.font).fontWeight("normal").fontSize("8pt");
    }
    if (this.data.reference !== void 0) {
      receiptTextContainer.addTSpan(translations.translations[this.language].reference).x(0).dy("18pt").fontFamily(this.font).fontWeight("bold").fontSize("6pt");
      receiptTextContainer.addTSpan(utils.formatReference(this.data.reference)).x(0).dy("9pt").fontFamily(this.font).fontWeight("normal").fontSize("8pt");
      receiptLineCount++;
    }
    if (this.data.debtor !== void 0) {
      const formattedDebtorAddress = textLayout.formatAddress(this.data.debtor);
      receiptTextContainer.addTSpan(translations.translations[this.language].payableBy).x(0).dy("18pt").fontFamily(this.font).fontWeight("bold").fontSize("6pt");
      let receiptDebtorAddressLines = [];
      for (const line of formattedDebtorAddress) {
        const messageLines = textLayout.fitTextToWidth(line, utils.mm2px(52), 2, "8pt");
        receiptDebtorAddressLines = [...receiptDebtorAddressLines, ...messageLines];
      }
      for (const line of receiptDebtorAddressLines) {
        receiptTextContainer.addTSpan(line).x(0).dy("9pt").fontFamily(this.font).fontWeight("normal").fontSize("8pt");
      }
    } else {
      receiptTextContainer.addTSpan(translations.translations[this.language].payableByName).x(0).dy("18pt").fontFamily(this.font).fontWeight("bold").fontSize("6pt");
      const referenceHeight = this.data.reference !== void 0 ? utils.pt2mm(18) : 0;
      this._addRectangle(
        5,
        12 + utils.pt2mm(9) + receiptLineCount * utils.pt2mm(9) + utils.pt2mm(referenceHeight) + utils.pt2mm(18) + 1,
        52,
        20
      );
    }
    const amountContainer = receiptContainer.addText().y("63mm");
    amountContainer.addTSpan(translations.translations[this.language].currency).x(0).dy("6pt").fontFamily(this.font).fontWeight("bold").fontSize("6pt");
    const amountXPosition = this.data.amount === void 0 ? 13 : 22;
    amountContainer.addTSpan(translations.translations[this.language].amount).x(`${amountXPosition}mm`).fontFamily(this.font).fontWeight("bold").fontSize("6pt");
    amountContainer.addTSpan(this.data.currency).x(0).dy("11pt").fontFamily(this.font).fontWeight("normal").fontSize("8pt");
    if (this.data.amount !== void 0) {
      amountContainer.addTSpan(utils.formatAmount(this.data.amount)).x(`${amountXPosition}mm`).fontFamily(this.font).fontWeight("normal").fontSize("8pt");
    } else {
      this._addRectangle(27, 68, 30, 10);
    }
    amountContainer.addTSpan(translations.translations[this.language].acceptancePoint).x("52mm").y("82mm").textAlign("right").fontFamily(this.font).fontWeight("bold").fontSize("6pt");
    const paymentPartContainer = this.instance.addSVG().x("67mm").y("5mm");
    paymentPartContainer.addText(translations.translations[this.language].paymentPart).x(0).y(0).dy("11pt").fontFamily(this.font).fontWeight("bold").fontSize("11pt");
    this._renderQRCode();
    const paymentPartMiddleTextContainer = paymentPartContainer.addText().y("63mm");
    paymentPartMiddleTextContainer.addTSpan(translations.translations[this.language].currency).x(0).dy("8pt").fontFamily(this.font).fontWeight("bold").fontSize("8pt");
    paymentPartMiddleTextContainer.addTSpan(translations.translations[this.language].amount).x("22mm").fontFamily(this.font).fontWeight("bold").fontSize("8pt");
    paymentPartMiddleTextContainer.addTSpan(this.data.currency).x(0).dy("13pt").fontFamily(this.font).fontWeight("normal").fontSize("10pt");
    if (this.data.amount !== void 0) {
      paymentPartMiddleTextContainer.addTSpan(utils.formatAmount(this.data.amount)).x("22mm").fontFamily(this.font).fontWeight("normal").fontSize("10pt");
    } else {
      this._addRectangle(
        78,
        68 + utils.pt2mm(8) + utils.pt2mm(5),
        40,
        15
      );
    }
    const alternativeSchemeContainer = paymentPartContainer.addText().x(0).y("90mm");
    if (this.data.av1 !== void 0) {
      const [scheme, data] = this.data.av1.split(/(\/.+)/);
      alternativeSchemeContainer.addTSpan(scheme).x(0).fontFamily(this.font).fontWeight("bold").fontSize("7pt");
      alternativeSchemeContainer.addTSpan(this.data.av1.length > 90 ? `${data.substr(0, 87)}...` : data).fontFamily(this.font).fontWeight("normal").fontSize("7pt");
    }
    if (this.data.av2 !== void 0) {
      const [scheme, data] = this.data.av2.split(/(\/.+)/);
      alternativeSchemeContainer.addTSpan(scheme).x(0).dy("8pt").fontFamily(this.font).fontWeight("bold").fontSize("7pt");
      alternativeSchemeContainer.addTSpan(this.data.av2.length > 90 ? `${data.substr(0, 87)}...` : data).fontFamily(this.font).fontWeight("normal").fontSize("7pt");
    }
    const paymentPartDebtorContainer = this.instance.addSVG().x("118mm").y("5mm");
    const paymentPartRightTextContainer = paymentPartDebtorContainer.addText();
    paymentPartRightTextContainer.addTSpan(translations.translations[this.language].account).x(0).y(0).dy("11pt").fontFamily(this.font).fontWeight("bold").fontSize("8pt");
    paymentPartRightTextContainer.addTSpan(utils.formatIBAN(this.data.creditor.account)).x(0).dy("11pt").fontFamily(this.font).fontWeight("normal").fontSize("10pt");
    paymentPartLineCount++;
    let paymentPartCreditorAddressLines = [];
    for (const line of formattedCreditorAddress) {
      const messageLines = textLayout.fitTextToWidth(line, utils.mm2px(52), 2, "8pt");
      paymentPartCreditorAddressLines = [...paymentPartCreditorAddressLines, ...messageLines];
    }
    for (const line of paymentPartCreditorAddressLines) {
      paymentPartRightTextContainer.addTSpan(line).x(0).dy("11pt").fontFamily(this.font).fontWeight("normal").fontSize("10pt");
      paymentPartLineCount++;
    }
    if (this.data.reference !== void 0) {
      paymentPartRightTextContainer.addTSpan(translations.translations[this.language].reference).x(0).dy("22pt").fontFamily(this.font).fontWeight("bold").fontSize("8pt");
      paymentPartRightTextContainer.addTSpan(utils.formatReference(this.data.reference)).x(0).dy("11pt").fontFamily(this.font).fontWeight("normal").fontSize("10pt");
      paymentPartLineCount++;
    }
    const shouldRenderAdditionalInformation = this.renderAdditionalInformation && this.data.additionalInformation !== void 0;
    const shouldRenderMessageSection = this.data.message !== void 0 || shouldRenderAdditionalInformation;
    if (shouldRenderMessageSection) {
      paymentPartRightTextContainer.addTSpan(translations.translations[this.language].additionalInformation).x(0).dy("22pt").fontFamily(this.font).fontWeight("bold").fontSize("8pt");
      const referenceType = utils.getReferenceType(this.data.reference);
      const maxLines = referenceType === "QRR" || referenceType === "SCOR" ? 3 : 4;
      const lengthInPixel = utils.mm2px(87);
      textLayout.getLineCountOfText(this.data.message, lengthInPixel, "10pt");
      const linesOfAdditionalInformation = textLayout.getLineCountOfText(shouldRenderAdditionalInformation ? this.data.additionalInformation : void 0, lengthInPixel, "10pt");
      if (shouldRenderAdditionalInformation) {
        if (referenceType === "QRR" || referenceType === "SCOR") {
          if (this.data.message !== void 0) {
            paymentPartRightTextContainer.addTSpan(textLayout.ellipsis(this.data.message, lengthInPixel, "10pt")).x(0).dy("11pt").fontFamily(this.font).fontWeight("normal").fontSize("10pt");
            paymentPartLineCount++;
          }
        } else {
          if (this.data.message !== void 0) {
            const maxLinesOfMessage = maxLines - linesOfAdditionalInformation;
            const messageLines = textLayout.fitTextToWidth(this.data.message, lengthInPixel, maxLinesOfMessage, "10pt");
            for (let i = 0; i < maxLinesOfMessage; i++) {
              paymentPartRightTextContainer.addTSpan(messageLines[i]).x(0).dy("11pt").fontFamily(this.font).fontWeight("normal").fontSize("10pt");
              paymentPartLineCount++;
            }
          }
        }
        const additionalInformationLines = textLayout.fitTextToWidth(this.data.additionalInformation, lengthInPixel, linesOfAdditionalInformation, "10pt");
        for (let i = 0; i < linesOfAdditionalInformation; i++) {
          paymentPartRightTextContainer.addTSpan(additionalInformationLines[i]).x(0).dy("11pt").fontFamily(this.font).fontWeight("normal").fontSize("10pt");
          paymentPartLineCount++;
        }
      } else if (this.data.message !== void 0) {
        const messageLines = textLayout.fitTextToWidth(this.data.message, lengthInPixel, maxLines, "10pt");
        for (let i = 0; i < maxLines; i++) {
          paymentPartRightTextContainer.addTSpan(messageLines[i]).x(0).dy("11pt").fontFamily(this.font).fontWeight("normal").fontSize("10pt");
          paymentPartLineCount++;
        }
      }
    }
    if (this.data.debtor !== void 0) {
      const formattedDebtorAddress = textLayout.formatAddress(this.data.debtor);
      paymentPartRightTextContainer.addTSpan(translations.translations[this.language].payableBy).x(0).dy("22pt").fontFamily(this.font).fontWeight("bold").fontSize("8pt");
      let paymentPartDebtorAddressLines = [];
      for (const line of formattedDebtorAddress) {
        const messageLines = textLayout.fitTextToWidth(line, utils.mm2px(52), 2, "8pt");
        paymentPartDebtorAddressLines = [...paymentPartDebtorAddressLines, ...messageLines];
      }
      for (const line of paymentPartDebtorAddressLines) {
        paymentPartRightTextContainer.addTSpan(line).x(0).dy("11pt").fontFamily(this.font).fontWeight("normal").fontSize("10pt");
      }
    } else {
      paymentPartRightTextContainer.addTSpan(translations.translations[this.language].payableByName).x(0).dy("22pt").fontFamily(this.font).fontWeight("bold").fontSize("8pt");
      const referenceHeight = this.data.reference !== void 0 ? utils.pt2mm(22) : 0;
      const shouldRenderAdditionalInformation2 = this.renderAdditionalInformation && this.data.additionalInformation !== void 0;
      const additionalInformationHeight = this.data.message !== void 0 || shouldRenderAdditionalInformation2 ? utils.pt2mm(22) : 0;
      this._addRectangle(
        118,
        5 + utils.pt2mm(11) + paymentPartLineCount * utils.pt2mm(11) + referenceHeight + additionalInformationHeight + utils.pt2mm(22) + 1,
        65,
        25
      );
    }
  }
  _renderQRCode() {
    const qrCode = new swissqrcode.SwissQRCode(this.data, void 0, this.qrTheme);
    qrCode.instance.x("67mm").y("17mm");
    this.instance.appendInstance(qrCode.instance);
  }
  _addRectangle(x, y, width, height) {
    const container = this.instance.addSVG(`${width}mm`, `${height}mm`);
    container.x(`${x}mm`).y(`${y}mm`);
    const length = 3;
    container.addLine("0mm", "0mm", `${length}mm`, "0mm").stroke(".75pt", "solid", "black");
    container.addLine(`${width - length}mm`, "0mm", `${width}mm`, "0mm").stroke(".75pt", "solid", "black");
    container.addLine(`${width}mm`, "0mm", `${width}mm`, `${length}mm`).stroke(".75pt", "solid", "black");
    container.addLine(`${width}mm`, `${height - length}mm`, `${width}mm`, `${height}mm`).stroke(".75pt", "solid", "black");
    container.addLine(`${width - length}mm`, `${height}mm`, `${width}mm`, `${height}mm`).stroke(".75pt", "solid", "black");
    container.addLine("0mm", `${height}mm`, `${length}mm`, `${height}mm`).stroke(".75pt", "solid", "black");
    container.addLine("0mm", `${height - length}mm`, "0mm", `${height}mm`).stroke(".75pt", "solid", "black");
    container.addLine("0mm", "0mm", "0mm", `${length}mm`).stroke(".75pt", "solid", "black");
    return container;
  }
}
exports.SwissQRBill = SwissQRBill;
