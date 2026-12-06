import { matchesConductorOccurrence, parseConductorQuery } from "./conductor-trace.ts";

function assertEquals<T>(actual: T, expected: T, label: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${label}: esperado ${JSON.stringify(expected)}, recibido ${JSON.stringify(actual)}`);
  }
}

Deno.test("interpreta número y color RD en formatos habituales", () => {
  assertEquals(parseConductorQuery("seguir conductor 189 RD"), { number: "189", color: "RD" }, "conductor 189 RD");
  assertEquals(parseConductorQuery("seguimiento 189 RD"), { number: "189", color: "RD" }, "189 RD sin palabra conductor");
  assertEquals(parseConductorQuery("conductor 189 (RD)"), { number: "189", color: "RD" }, "paréntesis");
  assertEquals(parseConductorQuery("buscar RD 189"), { number: "189", color: "RD" }, "color antes del número");
  assertEquals(parseConductorQuery("conductor 189, color RD"), { number: "189", color: "RD" }, "color explícito");
  assertEquals(parseConductorQuery("Conductor etiquetado con número 189 y color rojo (RD)"), { number: "189", color: "RD" }, "descripción española completa");
});

Deno.test("no confunde el color de otro conductor", () => {
  if (matchesConductorOccurrence("189 BN; 205 RD", "189", "RD")) throw new Error("189 BN no debe coincidir con 189 RD");
  if (matchesConductorOccurrence("189 WH", "189", "RD")) throw new Error("189 WH no debe coincidir con 189 RD");
  if (!matchesConductorOccurrence("189 RD 1", "189", "RD")) throw new Error("Debe aceptar 189 RD");
  if (!matchesConductorOccurrence("1 RD 189", "189", "RD")) throw new Error("Debe aceptar RD 189");
  if (!matchesConductorOccurrence("Conductor etiqueta 189, color RD", "189", "RD")) throw new Error("Debe aceptar etiqueta 189, color RD");
  if (!matchesConductorOccurrence("Conductor etiquetado con número 189 y color rojo (RD)", "189", "RD")) throw new Error("Debe aceptar la descripción española de número y color");
  if (!matchesConductorOccurrence("189 RD; 205 WH", "189", "RD")) throw new Error("Debe localizar 189 RD");
});

Deno.test("mantiene consultas sin color", () => {
  assertEquals(parseConductorQuery("seguimiento del conductor 189"), { number: "189", color: null }, "número sin color");
  assertEquals(parseConductorQuery("conductor 189, color DE"), { number: "189", color: null, invalidColor: true }, "código de color no reconocido");
  assertEquals(parseConductorQuery("CONDUCTOR 189 COLOR DE"), { number: "189", color: null, invalidColor: true }, "consulta exacta de prueba DE");
  assertEquals(parseConductorQuery("CONDUCTOR 189 COLOR ROJO"), { number: "189", color: null, invalidColor: true }, "nombre de color sin código no permitido");
});
