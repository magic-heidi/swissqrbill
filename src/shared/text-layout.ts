import { calculateTextWidth } from "./character-width.js";

import type { Creditor, Debtor } from "./types.js";


export function formatAddress(data: Creditor | Debtor): string[] {
  const countryPrefix = data.country !== "CH" ? `${data.country} - ` : "";
  if(data.buildingNumber !== undefined){
    return [data.name, `${data.address} ${data.buildingNumber}`, `${countryPrefix}${data.zip} ${data.city}`];
  } else {
    return [data.name, data.address, `${countryPrefix}${data.zip} ${data.city}`];
  }
}


export function getLineCountOfText(text: string | undefined, lengthInPixel: number, size: "10pt" | "8pt"): number {
  if(text === undefined){
    return 0;
  } else {
    let lines = 0;
    let remainder = calculateTextWidth(text, size);
    while(remainder > 1){
      lines++;
      remainder -= lengthInPixel;
    }
    return lines;
  }
}


export function fitTextToWidth(text: string, lengthInPixel: number, maxLines: number, size: "10pt" | "8pt"): string[] {
  if(maxLines < 1){
    return [];
  }

  const remainder = text.split(/([ |-])/g);
  let lines: string[] = [];
  let currentLine = "";

  const checkCurrentLine = (currentLine: string): { leftover: string; lines: string[]; } => {
    const lines: string[] = [];
    let leftover: string = "";
    if(calculateTextWidth(currentLine, size) > lengthInPixel){
      const currentWordRemainder = Array.from(currentLine);
      let currentWord = "";
      while(currentWordRemainder.length > 0){
        if(calculateTextWidth(currentWord, size) <= lengthInPixel){
          currentWord += currentWordRemainder.shift();
        } else {
          lines.push(currentWord);
          currentWord = "";
        }
      }
      if(currentWord !== ""){
        leftover = currentWord;
      }
    } else {
      lines.push(currentLine);
    }
    return { leftover, lines };
  };

  while(remainder.length > 0){

    const nextWord = remainder.shift()!;
    const separator = remainder.shift() ?? "";

    if(calculateTextWidth(currentLine + nextWord + separator, size) <= lengthInPixel){
      currentLine += nextWord + separator;
    } else {
      if(currentLine !== ""){
        const { leftover, lines: newLines } = checkCurrentLine(currentLine);
        lines.push(...newLines);
        currentLine = leftover + nextWord + separator;
      } else {
        currentLine = nextWord + separator;
      }
    }
  }
  if(currentLine !== "" && currentLine !== " "){
    const { leftover, lines: newLines } = checkCurrentLine(currentLine);
    lines.push(...newLines);
    if(leftover !== ""){
      lines.push(leftover);
    }
  }

  if(lines.length > maxLines){
    lines = lines.slice(0, maxLines);
    lines[lines.length - 1] = ellipsis(lines[lines.length - 1], lengthInPixel, size);
  }

  return lines;

}


export function ellipsis(text: string, lengthInPixel: number, size: "10pt" | "8pt"): string {

  let result = "";

  if(calculateTextWidth(text, size) > lengthInPixel){
    for(const character of text){
      if(calculateTextWidth(`${result}${character}...`, size) <= lengthInPixel){
        result += character;
      } else {
        break;
      }
    }
  } else {
    return text;
  }

  if(result.endsWith(" ")){
    result = result.slice(0, -1);
  }

  return `${result}...`;

}
