import { extractPdfFilename, extractRequestedPages } from "./document-query-utils.ts";

Deno.test("extracts multiple physical PDF pages", () => {
  const pages = extractRequestedPages("Coteja las páginas físicas 49 y 80 del plano");
  if (pages.join(",") !== "49,80") throw new Error("Expected pages 49 and 80");
});

Deno.test("extracts a single page and removes duplicates", () => {
  const pages = extractRequestedPages("Revisa página 80 y página física 80");
  if (pages.join(",") !== "80") throw new Error("Expected one page 80");
});

Deno.test("extracts the requested PDF filename", () => {
  const filename = extractPdfFilename("Usa T87911031210ES_BARAJAS_T4T4S_Rev_J_ESQUEMA.pdf página 80");
  if (filename !== "T87911031210ES_BARAJAS_T4T4S_Rev_J_ESQUEMA.pdf") {
    throw new Error("Unexpected PDF filename");
  }
});
