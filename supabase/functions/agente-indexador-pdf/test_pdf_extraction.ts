import * as pdfjs from "npm:pdfjs-dist@4.10.38/legacy/build/pdf.mjs";
import { normalizePdfTextItems } from "./text-utils.ts";

const fixtureBase64 = "JVBERi0xLjMKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSCj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9CYXNlRm9udCAvSGVsdmV0aWNhIC9FbmNvZGluZyAvV2luQW5zaUVuY29kaW5nIC9OYW1lIC9GMSAvU3VidHlwZSAvVHlwZTEgL1R5cGUgL0ZvbnQKPj4KZW5kb2JqCjMgMCBvYmoKPDwKL0NvbnRlbnRzIDcgMCBSIC9NZWRpYUJveCBbIDAgMCAzMDAgMjAwIF0gL1BhcmVudCA2IDAgUiAvUmVzb3VyY2VzIDw8Ci9Gb250IDEgMCBSIC9Qcm9jU2V0IFsgL1BERiAvVGV4dCAvSW1hZ2VCIC9JbWFnZUMgL0ltYWdlSSBdCj4+IC9Sb3RhdGUgMCAvVHJhbnMgPDwKCj4+IAogIC9UeXBlIC9QYWdlCj4+CmVuZG9iago0IDAgb2JqCjw8Ci9QYWdlTW9kZSAvVXNlTm9uZSAvUGFnZXMgNiAwIFIgL1R5cGUgL0NhdGFsb2cKPj4KZW5kb2JqCjUgMCBvYmoKPDwKL0F1dGhvciAoYW5vbnltb3VzKSAvQ3JlYXRpb25EYXRlIChEOjIwMjYxMjA1MTM1NjA0KzAwJzAwJykgL0NyZWF0b3IgKGFub255bW91cykgL0tleXdvcmRzICgpIC9Nb2REYXRlIChEOjIwMjYxMjA1MTM1NjA0KzAwJzAwJykgL1Byb2R1Y2VyIChSZXBvcnRMYWIgUERGIExpYnJhcnkgLSBcKG9wZW5zb3VyY2VcKSkgCiAgL1N1YmplY3QgKHVuc3BlY2lmaWVkKSAvVGl0bGUgKHVudGl0bGVkKSAvVHJhcHBlZCAvRmFsc2UKPj4KZW5kb2JqCjYgMCBvYmoKPDwKL0NvdW50IDEgL0tpZHMgWyAzIDAgUiBdIC9UeXBlIC9QYWdlcwo+PgplbmRvYmoKNyAwIG9iago8PAovRmlsdGVyIFsgL0FTQ0lJODVEZWNvZGUgL0ZsYXRlRGVjb2RlIF0gL0xlbmd0aCAxNTYKPj4Kc3RyZWFtCkdhclcvWW1TPyUnTGhiRmA+UjJscWF1YGVDRWorWmRfPE9UODAiRylPUWNdYE1NJE9kMzVhaHRVIS9eZ1tmRVA5ZmFDXU9HSnBRbEhHalFcSiwtKWtVRnNzMGltUDk2KkwrSUBaZSknOXBbbCgrTSpCOzpUPCwnVVg7UDpQTmNIV3E1R2AjYk05M00+ZD5eP2dlLmEia0c6IWJ+PmVuZHN0cmVhbQplbmRvYmoKeHJlZgowIDgKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDYxIDAwMDAwIG4gCjAwMDAwMDAwOTIgMDAwMDAgbiAKMDAwMDAwMDE5OSAwMDAwMCBuIAowMDAwMDAwMzkyIDAwMDAwIG4gCjAwMDAwMDA0NjAgMDAwMDAgbiAKMDAwMDAwMDcyMSAwMDAwMCBuIAowMDAwMDAwNzgwIDAwMDAwIG4gCnRyYWlsZXIKPDwKL0lEIApbPDBmNGIwODQyZTNjOWVhZGRmMGY4MDdiZDYwZGE2ZDcwPjwwZjRiMDg0MmUzYzllYWRkZjBmODA3YmQ2MGRhNmQ3MD5dCiUgUmVwb3J0TGFiIGdlbmVyYXRlZCBQREYgZG9jdW1lbnQgLS0gZGlnZXN0IChvcGVuc291cmNlKQoKL0luZm8gNSAwIFIKL1Jvb3QgNCAwIFIKL1NpemUgOAo+PgpzdGFydHhyZWYKMTAyNgolJUVPRgo=";
const binary = atob(fixtureBase64);
const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
const pdf = await pdfjs.getDocument({
  data: bytes,
  useSystemFonts: true,
  isEvalSupported: false,
  disableFontFace: true,
}).promise;
if (pdf.numPages !== 1) throw new Error(`Se esperaba 1 página y llegaron ${pdf.numPages}`);
const page = await pdf.getPage(1);
const content = await page.getTextContent();
const extracted = normalizePdfTextItems(content.items as any[]);
if (!extracted.includes("PBB TEST INDEXADOR RCS") ||
    !extracted.includes("Alarma 071 sensores neutrales")) {
  throw new Error(`Extracción incorrecta: ${extracted}`);
}
await pdf.destroy();
console.log("OK: PDF de prueba leído; página 1 y texto esperado extraídos.");

// Un archivo que no es PDF debe rechazarse sin llegar a la fase de indexación.
const invalidTask = pdfjs.getDocument({ data: new Uint8Array([0, 1, 2, 3, 4, 5]) });
let invalidPdfRejected = false;
try {
  await invalidTask.promise;
} catch {
  invalidPdfRejected = true;
} finally {
  await invalidTask.destroy().catch(() => undefined);
}
if (!invalidPdfRejected) throw new Error("Un archivo corrupto/no PDF no fue rechazado.");
console.log("OK: PDF corrupto rechazado por PDF.js.");
