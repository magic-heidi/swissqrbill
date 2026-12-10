import { Creditor, Debtor } from './types.js';
export declare function formatAddress(data: Creditor | Debtor): string[];
export declare function getLineCountOfText(text: string | undefined, lengthInPixel: number, size: "10pt" | "8pt"): number;
export declare function fitTextToWidth(text: string, lengthInPixel: number, maxLines: number, size: "10pt" | "8pt"): string[];
export declare function ellipsis(text: string, lengthInPixel: number, size: "10pt" | "8pt"): string;
