import { buildPageLayout } from "./layout-utils.ts";

Deno.test("buildPageLayout groups text by vertical position and orders left to right", () => {
  const layout = buildPageLayout([
    { str: "ADELANTE", transform: [1, 0, 0, 10, 100, 700], width: 50, height: 10 },
    { str: "DIN03", transform: [1, 0, 0, 10, 20, 700], width: 30, height: 10 },
    { str: "ATRAS", transform: [1, 0, 0, 10, 20, 680], width: 30, height: 10 },
  ], 600, 800);

  if (layout.lines.length !== 2) throw new Error("Expected two visual lines");
  if (layout.lines[0].text !== "DIN03 ADELANTE") throw new Error("Incorrect horizontal ordering");
  if (layout.lines[1].text !== "ATRAS") throw new Error("Incorrect vertical grouping");
  if (layout.lines[0].items[0].x !== 20) throw new Error("X coordinate was not retained");
});

Deno.test("buildPageLayout ignores malformed and empty text items", () => {
  const layout = buildPageLayout([
    null,
    { str: "   ", transform: [1, 0, 0, 10, 10, 700], width: 10, height: 10 },
    { str: "OK", transform: [1, 0, 0, 10, 10, 700], width: 10, height: 10 },
    { str: "BAD", transform: [1, 0, 0], width: 10, height: 10 },
  ], 600, 800);

  if (layout.lines.length !== 1 || layout.lines[0].text !== "OK") {
    throw new Error("Malformed items should be ignored");
  }
});
