import { describe, expect, test } from "vitest";

import { SwissQRBill as HTMLSwissQRBill, SwissQRCode as HTMLSwissQRCode } from "swissqrbill:html";
import { SwissQRBill as SVGSwissQRBill } from "swissqrbill:svg";
import {
  creditorWithMaxedOutFieldLengths,
  creditorWithNormalIBANAndReference,
  creditorWithQRIBAN,
  debtorWithMaxedOutFieldLengths,
  minimalRequired,
  minimalRequiredWithAdditionalInformation,
  minimalRequiredWithAlternativeScheme1and2,
  minimalRequiredWithAmount,
  minimalRequiredWithDebtor,
  minimalRequiredWithMaxedOutMessage,
  minimalRequiredWithMessage
} from "swissqrbill:tests:data/valid-data.js";

import { escapeHTML } from "./escape.js";

import type { Data, Language } from "swissqrbill:types";


function decodeEntities(value: string): string {
  return value
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function extractSVGTextLines(svg: string): string[] {
  const lines: string[] = [];

  // Match either self-closing <text .../> or <text ...>content</text>
  // For AV1/AV2, SVG puts bold scheme and normal data in adjacent tspan elements inside the AV <text y="90mm">.
  const textBlocks = svg.matchAll(/<text\b[^>]*?(?:\/>|>([\S\s]*?)<\/text>)/g);

  for(const block of textBlocks){
    const inner = block[1];
    if(!inner){
      continue;
    }

    if(!inner.includes("<tspan")){
      const content = decodeEntities(inner);
      if(content !== ""){
        lines.push(content);
      }
      continue;
    }

    const isAlternativeSchemeBlock = block[0].includes('y="90mm"');
    const tspanMatches = [...inner.matchAll(/<tspan\b[^>]*>([^<]*)<\/tspan>/g)];

    if(isAlternativeSchemeBlock){
      for(let i = 0; i < tspanMatches.length; i += 2){
        const scheme = decodeEntities(tspanMatches[i]?.[1] ?? "");
        const data = decodeEntities(tspanMatches[i + 1]?.[1] ?? "");
        const combined = `${scheme}${data}`;
        if(combined !== ""){
          lines.push(combined);
        }
      }
    } else {
      for(const match of tspanMatches){
        const content = decodeEntities(match[1]);
        if(content !== ""){
          lines.push(content);
        }
      }
    }
  }

  return lines;
}

function extractHTMLTextLines(html: string): string[] {
  const withoutSVGs = html.replace(/<svg\b[\S\s]*?<\/svg>/g, "");
  const lines: string[] = [];

  // Leaf divs (no nested <div) contain either plain text or <span> pairs (for AV1/AV2)
  const leafDivs = withoutSVGs.matchAll(/<div\b[^>]*>((?:(?!<div\b)[\S\s])*?)<\/div>/g);
  for(const match of leafDivs){
    const text = decodeEntities(match[1].replace(/<[^>]+>/g, ""));
    if(text !== ""){
      lines.push(text);
    }
  }

  return lines;
}


const fullDataWithQRReference: Data = {
  amount: 1994.75,
  creditor: {
    account: "CH44 3199 9123 0008 8901 2",
    address: "Musterstrasse",
    buildingNumber: 7,
    city: "Musterstadt",
    country: "CH",
    name: "SwissQRBill",
    zip: 1234
  },
  currency: "CHF",
  debtor: {
    address: "Musterstrasse",
    buildingNumber: 1,
    city: "Musterstadt",
    country: "CH",
    name: "Peter Muster",
    zip: 1234
  },
  message: "Invoice 2026-001",
  reference: "21 00000 00003 13947 14300 09017"
};

const messageAndAdditionalInfoNearLimit: Data = {
  ...minimalRequiredWithDebtor,
  additionalInformation: "//S1/10/10201409/11/190512/20/1400.000-53/30/106017086",
  amount: 250.5,
  message: "Long payment message approaching the maximum line limit to verify ellipsis shortening"
};

const messageAndAdditionalInfoWithQRRef: Data = {
  ...creditorWithQRIBAN,
  additionalInformation: "//S1/10/10201409/11/190512/20/1400.000-53/30/106017086",
  amount: 250.5,
  debtor: minimalRequiredWithDebtor.debtor,
  message: "Long payment message with a QR reference that must be shortened to a single line here"
};


describe("html swissqrbill", () => {

  test.each(["King’s Park Road", "Lake – Park Road"])("keeps the complete address on both slip halves: %s", address => {
    const data = {
      ...minimalRequired,
      creditor: { ...minimalRequired.creditor, address, buildingNumber: 5 }
    };
    const street = `${address} 5`;
    const html = extractHTMLTextLines(new HTMLSwissQRBill(data).toString());
    const svg = extractSVGTextLines(new SVGSwissQRBill(data).toString());
    expect(html.filter(line => line === street)).toHaveLength(2);
    expect(svg.filter(line => line === street)).toHaveLength(2);
  });

  describe("snapshots", () => {

    test("full data with QR reference", () => {
      const qrBill = new HTMLSwissQRBill(fullDataWithQRReference);
      expect(qrBill.height).toBe("105mm");
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("with SCOR reference", () => {
      const qrBill = new HTMLSwissQRBill({
        ...creditorWithNormalIBANAndReference,
        amount: 420,
        debtor: minimalRequiredWithDebtor.debtor
      });
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("no reference", () => {
      const qrBill = new HTMLSwissQRBill({
        ...minimalRequiredWithDebtor,
        amount: 99.95
      });
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("no amount and no debtor (corner brackets)", () => {
      const qrBill = new HTMLSwissQRBill(minimalRequired);
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("message plus additional information near line limit (NON reference)", () => {
      const qrBill = new HTMLSwissQRBill(messageAndAdditionalInfoNearLimit);
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("message plus additional information near line limit (QRR reference)", () => {
      const qrBill = new HTMLSwissQRBill(messageAndAdditionalInfoWithQRRef);
      expect(qrBill.toString()).toContain("...");
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("av1 and av2", () => {
      const qrBill = new HTMLSwissQRBill(minimalRequiredWithAlternativeScheme1and2);
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test.each<Language>(["DE", "EN", "FR", "IT", "RM"])("language: %s", language => {
      const qrBill = new HTMLSwissQRBill(fullDataWithQRReference, { language });
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("outlines off", () => {
      const qrBill = new HTMLSwissQRBill(minimalRequired, { outlines: false });
      expect(qrBill.height).toBe("105mm");
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("scissors off (enables separate)", () => {
      const qrBill = new HTMLSwissQRBill(minimalRequired, { scissors: false });
      expect(qrBill.height).toBe("110mm");
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("separate on", () => {
      const qrBill = new HTMLSwissQRBill(minimalRequired, { separate: true });
      expect(qrBill.height).toBe("110mm");
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("scissors off and separate off", () => {
      const qrBill = new HTMLSwissQRBill(minimalRequired, { scissors: false, separate: false });
      expect(qrBill.height).toBe("105mm");
      expect(qrBill.toString()).toMatchSnapshot();
    });

    test("outlines off, scissors off, and separate off", () => {
      const qrBill = new HTMLSwissQRBill(minimalRequired, { outlines: false, scissors: false, separate: false });
      expect(qrBill.height).toBe("105mm");
      expect(qrBill.toString()).toMatchSnapshot();
    });

  });


  describe("parity with SVG renderer", () => {

    test.each<[string, Data]>([
      ["full data with QR reference", fullDataWithQRReference],
      ["SCOR reference", creditorWithNormalIBANAndReference],
      ["minimal required (no amount, no debtor)", minimalRequired],
      ["minimal required with amount", minimalRequiredWithAmount],
      ["minimal required with debtor", minimalRequiredWithDebtor],
      ["creditor with maxed out field lengths", creditorWithMaxedOutFieldLengths],
      ["debtor with maxed out field lengths", debtorWithMaxedOutFieldLengths],
      ["short message", minimalRequiredWithMessage],
      ["maxed out message", minimalRequiredWithMaxedOutMessage],
      ["additional information", minimalRequiredWithAdditionalInformation],
      ["message + additional information near limit (NON)", messageAndAdditionalInfoNearLimit],
      ["message + additional information near limit (QRR)", messageAndAdditionalInfoWithQRRef],
      ["av1 and av2", minimalRequiredWithAlternativeScheme1and2]
    ])("%s has identical text lines in identical order", (_, data) => {
      const svgOutput = new SVGSwissQRBill(data).toString();
      const htmlOutput = new HTMLSwissQRBill(data).toString();

      expect(extractHTMLTextLines(htmlOutput)).toEqual(extractSVGTextLines(svgOutput));
    });

    test.each<Language>(["DE", "EN", "FR", "IT", "RM"])("language %s has identical text lines", language => {
      const svgOutput = new SVGSwissQRBill(fullDataWithQRReference, { language }).toString();
      const htmlOutput = new HTMLSwissQRBill(fullDataWithQRReference, { language }).toString();

      expect(extractHTMLTextLines(htmlOutput)).toEqual(extractSVGTextLines(svgOutput));
    });

  });


  describe("options and output invariants", () => {

    test("contains no <text and no <style and no class attributes", () => {
      const html = new HTMLSwissQRBill(fullDataWithQRReference, { separate: true }).toString();

      expect(html).not.toContain("<text");
      expect(html).not.toContain("<style");
      expect(html).not.toContain("class=");
    });

    test("does not emit empty line elements for short messages", () => {
      const html = new HTMLSwissQRBill(minimalRequiredWithMessage).toString();

      expect(html).not.toMatch(/<div\b[^>]*><\/div>/);
    });

    test("applies custom fontName and explicit color on root", () => {
      const html = new HTMLSwissQRBill(fullDataWithQRReference, { fontName: "Inter Variable" }).toString();

      expect(html).toContain("font-family: Inter Variable;");
      expect(html).toContain("color: #000000;");
    });

    test("applies qrTheme colors", () => {
      const html = new HTMLSwissQRBill(minimalRequired, {
        qrTheme: {
          cross: {
            bgColor: "#1D4ED8",
            borderColor: "#FFFFFF",
            fillColor: "#FFFFFF"
          },
          moduleColor: "#1D4ED8"
        }
      }).toString();

      expect(html).toContain('fill="#1D4ED8"');
      expect(html).toContain('fill="#FFFFFF"');
    });

    test("respects renderAdditionalInformation: false", () => {
      const html = new HTMLSwissQRBill({
        ...minimalRequiredWithAdditionalInformation,
        message: "Visible message"
      }, { renderAdditionalInformation: false }).toString();

      expect(html).toContain("Visible message");
      expect(html).not.toContain(minimalRequiredWithAdditionalInformation.additionalInformation!);
    });

    test("standalone SwissQRCode renders inline SVG without <text", () => {
      const qrCode = new HTMLSwissQRCode(minimalRequired, 46, { moduleColor: "#123456" });
      const svg = qrCode.toString();

      expect(svg).toContain("<svg");
      expect(svg).toContain('fill="#123456"');
      expect(svg).not.toContain("<text");
    });

  });


  describe("security / HTML escaping", () => {

    test("escapeHTML escapes all five HTML special characters", () => {
      expect(escapeHTML("& < > \" '")).toBe("&amp; &lt; &gt; &quot; &#39;");
    });

    test("escapes <script> and quotes in address fields and message", () => {
      const maliciousData: Data = {
        amount: 10,
        creditor: {
          account: "CH58 0079 1123 0008 8901 2",
          address: "Main \"St\" & <img src=x>",
          city: "Zurich",
          country: "CH",
          name: "<script>alert(\"xss\")</script>",
          zip: 8000
        },
        currency: "CHF",
        debtor: {
          address: "Debtor 'Ave' <script>",
          city: "Bern",
          country: "CH",
          name: "Bob \"O'Connor\" & Co",
          zip: 3000
        },
        message: "<script>alert('msg')</script>"
      };

      const html = new HTMLSwissQRBill(maliciousData).toString();

      expect(html).not.toContain("<script>");
      expect(html).not.toContain("<img");
      expect(html).toContain("&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;");
      expect(html).toContain("Main &quot;St&quot; &amp; &lt;img src=x&gt;");
      expect(html).toContain("Bob &quot;O&#39;Connor&quot; &amp; Co");
      expect(html).toContain("Debtor &#39;Ave&#39; &lt;script&gt;");
      expect(html).toContain("&lt;script&gt;alert(&#39;msg&#39;)&lt;/script&gt;");
    });

  });

});
