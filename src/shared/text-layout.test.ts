import { describe, expect, test } from "vitest";

import { calculateTextWidth } from "./character-width.js";
import { ellipsis, fitTextToWidth } from "./text-layout.js";
import { mm2px } from "./utils.js";


describe("text layout", () => {
  const width = mm2px(87);

  test("keeps text with typographic punctuation that fits on the line", () => {
    const message = "Facture pour l’entretien de l’ascenseur et l’eau d’avril"; // cspell:disable-line
    expect(ellipsis(message, width, "10pt")).toBe(message);
  });

  test("measures accented letters like their base letter", () => {
    expect(calculateTextWidth("Kovačević", "8pt")) // cspell:disable-line
      .toBe(calculateTextWidth("Kovacevic", "8pt")); // cspell:disable-line
  });

  test("measures composed and decomposed text the same", () => {
    const name = "Zürcher Künstlerförderung Zürich";

    expect(calculateTextWidth(name.normalize("NFD"), "8pt"))
      .toBe(calculateTextWidth(name, "8pt"));
  });

  test("does not split surrogate pairs", () => {
    const text = `${"a".repeat(44)}😀😀bbb`;
    const lines = fitTextToWidth(text, width, 4, "10pt");

    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join("")).toBe(text);

    for(const line of [...lines, ellipsis(text, width, "10pt")]){
      expect(line).not.toMatch(/\p{Surrogate}/u);
    }
  });

  test("returns no lines when no line is available", () => {
    expect(fitTextToWidth("Rechnung 2026-001", width, 0, "10pt"))
      .toEqual([]);
  });
});
