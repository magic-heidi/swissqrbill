import { Data, HTMLOptions } from '../shared/types.js';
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
export declare class SwissQRBill {
    private scissors;
    private separate;
    private outlines;
    private language;
    private font;
    private renderAdditionalInformation;
    private data;
    private qrTheme;
    private _html;
    constructor(data: Data, options?: HTMLOptions);
    /**
     * Outputs the QR-Bill as a self-contained HTML fragment string.
     *
     * @returns The HTML markup string.
     */
    toString(): string;
    /**
     * Returns the total height of the rendered QR-Bill as a CSS length string (e.g. `"105mm"`).
     * The height is 110mm if the separation text is shown above the payment part, 105mm otherwise.
     *
     * @returns The height as a CSS length string in millimeters.
     */
    get height(): string;
    private _render;
    private _getMessageLines;
}
