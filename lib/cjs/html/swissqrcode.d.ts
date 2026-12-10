import { QRTheme } from '../shared/qr-theme.js';
import { Data } from '../shared/types.js';
/**
 * Renders a Swiss QR Code as a self-contained inline SVG string without DOM dependencies.
 */
export declare class SwissQRCode {
    private _svg;
    /**
     * Creates a Swiss QR Code.
     *
     * @param data The data to be encoded in the QR code.
     * @param size The size of the QR code in mm.
     * @param theme Colors used to render the QR code.
     * @throws { ValidationError } Throws an error if the data is invalid.
     */
    constructor(data: Data, size?: number, theme?: QRTheme);
    /**
     * Outputs the QR Code SVG as a string.
     *
     * @returns The SVG markup string.
     */
    toString(): string;
}
