import { cleanData } from "swissqrbill:shared:cleaner.js";
import { qrcodegen } from "swissqrbill:shared:qr-code-generator.js";
import { QRTheme } from "swissqrbill:shared:qr-theme.js";
import { validateData } from "swissqrbill:shared:validator.js";
import { getReferenceType, mm2pt } from "swissqrbill:utils";

import type { Data } from "swissqrbill:shared:types.js";


export function generateQRData(data: Data): string {

  const cleanedData = cleanData(data);

  validateData(cleanedData);

  const amount = cleanedData.amount?.toFixed(2);
  const reference = getReferenceType(cleanedData.reference);

  const qrData: string[] = [
    "SPC",                                                               // Swiss Payments Code
    "0200",                                                              // Version
    "1",                                                                 // Coding Type UTF-8
    cleanedData.creditor.account ?? "",                                  // IBAN
    "S",                                                                 // Address Type
    cleanedData.creditor.name,                                           // Name
    cleanedData.creditor.address,                                        // Address
    cleanedData.creditor.buildingNumber                                  // Building number
      ? `${cleanedData.creditor.buildingNumber}`
      : "",
    `${cleanedData.creditor.zip}`,                                       // Zip
    cleanedData.creditor.city,                                           // City
    cleanedData.creditor.country,                                        // Country
    "",                                                                  // 1x Empty
    "",                                                                  // 2x Empty
    "",                                                                  // 3x Empty
    "",                                                                  // 4x Empty
    "",                                                                  // 5x Empty
    "",                                                                  // 6x Empty
    "",                                                                  // 7x Empty
    amount ?? "",                                                        // Amount
    cleanedData.currency,                                                // Currency
    ...cleanedData.debtor
      ? [
        "S",                                                             // Address Type
        cleanedData.debtor.name,                                         // Name
        cleanedData.debtor.address,                                      // Address
        cleanedData.debtor.buildingNumber                                // Building number
          ? `${cleanedData.debtor.buildingNumber}`
          : "",
        `${cleanedData.debtor.zip}`,                                     // Zip
        cleanedData.debtor.city,                                         // City
        cleanedData.debtor.country ?? ""                                 // Country
      ]
      : [
        "",                                                              // Empty address type
        "",                                                              // Empty name
        "",                                                              // Empty address
        "",                                                              // Empty building number
        "",                                                              // Empty zip field
        "",                                                              // Empty city field
        ""                                                               // Empty country
      ],
    reference,                                                           // Reference type
    cleanedData.reference ?? "",                                         // Reference
    cleanedData.message ?? "",                                           // Unstructured message
    "EPD",                                                               // End of payment data
    ...cleanedData.additionalInformation ||                              // Additional information
    cleanedData.av1 || cleanedData.av2
      ? [
        cleanedData.additionalInformation ?? ""
      ]
      : [],
    ...cleanedData.av1 || cleanedData.av2                                // Alternative scheme 1
      ? [
        cleanedData.av1 ?? ""
      ]
      : [],
    ...cleanedData.av2                                                   // Alternative scheme 2
      ? [
        cleanedData.av2
      ]
      : []
  ];

  return qrData.join("\n");

}


function encodeQRCode(data: Data): qrcodegen.QrCode {
  const qrData = generateQRData(data);
  const eci = qrcodegen.QrSegment.makeEci(26);
  const segments = qrcodegen.QrSegment.makeSegments(qrData);

  return qrcodegen.QrCode.encodeSegments([eci, ...segments], qrcodegen.QrCode.Ecc.MEDIUM, 10, 25, -1, false);
}


export function renderQRCode(data: Data, size: number, renderBlockFunction: (x: number, y: number, blockSize: number) => void): void {
  const qrCode = encodeQRCode(data);
  const blockSize = size / qrCode.size;

  for(let x = 0; x < qrCode.size; x++){
    const xPos = x * blockSize;
    for(let y = 0; y < qrCode.size; y++){
      const yPos = y * blockSize;
      if(qrCode.getModule(x, y)){
        renderBlockFunction(xPos, yPos, blockSize);
      }
    }
  }
}


/**
 * Renders all dark QR code modules as a single SVG path.
 * The path uses a grid of whole modules (one unit per module) and merges horizontally adjacent modules into a single rectangle.
 * Scale it by `size / moduleCount` to get a QR code of `size` × `size`.
 *
 * @internal
 */
export function renderQRCodePath(data: Data): { d: string; moduleCount: number; } {
  const qrCode = encodeQRCode(data);
  const commands: string[] = [];

  for(let y = 0; y < qrCode.size; y++){
    for(let x = 0; x < qrCode.size; x++){
      if(!qrCode.getModule(x, y)){
        continue;
      }
      const start = x;
      while(x + 1 < qrCode.size && qrCode.getModule(x + 1, y)){
        x++;
      }
      const length = x - start + 1;
      commands.push(`M${start} ${y}h${length}v1h-${length}z`);
    }
  }

  return { d: commands.join(""), moduleCount: qrCode.size };
}


export function renderSwissCross(
  size: number,
  renderRectFunction: (x: number, y: number, width: number, height: number, fillColor: string) => void,
  theme = QRTheme.resolve()
): void {

  const scale = size / mm2pt(46);

  const swissCrossWhiteBackgroundSize = mm2pt(7) * scale;
  const swissCrossBlackBackgroundSize = mm2pt(6) * scale;

  const swissCrossThickness = mm2pt(1.17) * scale;
  const swissCrossLength = mm2pt(3.89) * scale;

  renderRectFunction(
    size / 2 - swissCrossWhiteBackgroundSize / 2,
    size / 2 - swissCrossWhiteBackgroundSize / 2,
    swissCrossWhiteBackgroundSize,
    swissCrossWhiteBackgroundSize,
    theme.cross.borderColor
  );

  renderRectFunction(
    size / 2 - swissCrossBlackBackgroundSize / 2,
    size / 2 - swissCrossBlackBackgroundSize / 2,
    swissCrossBlackBackgroundSize,
    swissCrossBlackBackgroundSize,
    theme.cross.bgColor
  );

  renderRectFunction(
    size / 2 - swissCrossLength / 2,
    size / 2 - swissCrossThickness / 2,
    swissCrossLength,
    swissCrossThickness,
    theme.cross.fillColor
  );

  renderRectFunction(
    size / 2 - swissCrossThickness / 2,
    size / 2 - swissCrossLength / 2,
    swissCrossThickness,
    swissCrossLength,
    theme.cross.fillColor
  );

}
