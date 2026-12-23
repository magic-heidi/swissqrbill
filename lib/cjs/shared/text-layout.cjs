"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const characterWidth = require("./character-width.cjs");
function formatAddress(data) {
  const countryPrefix = data.country !== "CH" ? `${data.country} - ` : "";
  if (data.buildingNumber !== void 0) {
    return [data.name, `${data.address} ${data.buildingNumber}`, `${countryPrefix}${data.zip} ${data.city}`];
  } else {
    return [data.name, data.address, `${countryPrefix}${data.zip} ${data.city}`];
  }
}
function getLineCountOfText(text, lengthInPixel, size) {
  if (text === void 0) {
    return 0;
  } else {
    let lines = 0;
    let remainder = characterWidth.calculateTextWidth(text, size);
    while (remainder > 1) {
      lines++;
      remainder -= lengthInPixel;
    }
    return lines;
  }
}
function fitTextToWidth(text, lengthInPixel, maxLines, size) {
  var _a;
  if (maxLines < 1) {
    return [];
  }
  const remainder = text.split(/([ |-])/g);
  let lines = [];
  let currentLine = "";
  const checkCurrentLine = (currentLine2) => {
    const lines2 = [];
    let leftover = "";
    if (characterWidth.calculateTextWidth(currentLine2, size) > lengthInPixel) {
      const currentWordRemainder = Array.from(currentLine2);
      let currentWord = "";
      while (currentWordRemainder.length > 0) {
        if (characterWidth.calculateTextWidth(currentWord, size) <= lengthInPixel) {
          currentWord += currentWordRemainder.shift();
        } else {
          lines2.push(currentWord);
          currentWord = "";
        }
      }
      if (currentWord !== "") {
        leftover = currentWord;
      }
    } else {
      lines2.push(currentLine2);
    }
    return { leftover, lines: lines2 };
  };
  while (remainder.length > 0) {
    const nextWord = remainder.shift();
    const separator = (_a = remainder.shift()) != null ? _a : "";
    if (characterWidth.calculateTextWidth(currentLine + nextWord + separator, size) <= lengthInPixel) {
      currentLine += nextWord + separator;
    } else {
      if (currentLine !== "") {
        const { leftover, lines: newLines } = checkCurrentLine(currentLine);
        lines.push(...newLines);
        currentLine = leftover + nextWord + separator;
      } else {
        currentLine = nextWord + separator;
      }
    }
  }
  if (currentLine !== "" && currentLine !== " ") {
    const { leftover, lines: newLines } = checkCurrentLine(currentLine);
    lines.push(...newLines);
    if (leftover !== "") {
      lines.push(leftover);
    }
  }
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[lines.length - 1] = ellipsis(lines[lines.length - 1], lengthInPixel, size);
  }
  return lines;
}
function ellipsis(text, lengthInPixel, size) {
  let result = "";
  if (characterWidth.calculateTextWidth(text, size) > lengthInPixel) {
    for (const character of text) {
      if (characterWidth.calculateTextWidth(`${result}${character}...`, size) <= lengthInPixel) {
        result += character;
      } else {
        break;
      }
    }
  } else {
    return text;
  }
  if (result.endsWith(" ")) {
    result = result.slice(0, -1);
  }
  return `${result}...`;
}
exports.ellipsis = ellipsis;
exports.fitTextToWidth = fitTextToWidth;
exports.formatAddress = formatAddress;
exports.getLineCountOfText = getLineCountOfText;
