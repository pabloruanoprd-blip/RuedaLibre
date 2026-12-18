import assert from "node:assert/strict";
import test from "node:test";
import { GestorReservas } from "../js/reservas.js";

const gestor = new GestorReservas();
const reservaValida = {
  id: "RL-1",
  cliente: "Ana Pérez",
  bicis: ["B001"],
  inicio: "2026-12-18",
  fin: "2026-12-20",
  estado: "pendiente",
};

test("exporta reservas válidas y normaliza fechas a ISO", () => {
  const resultado = JSON.parse(gestor.exportarReservas([reservaValida]));

  assert.equal(resultado[0].inicio, "2026-12-18T00:00:00.000Z");
  assert.equal(resultado[0].fin, "2026-12-20T00:00:00.000Z");
  assert.deepEqual(resultado[0].bicis, ["B001"]);
});

test("rechaza reservas incompletas con mensajes de validación útiles", () => {
  assert.throws(
    () => gestor.exportarReservas([{ ...reservaValida, fin: "2026-02-30" }]),
    { name: "RangeError", message: /fecha de fin debe ser válida/ }
  );
  assert.throws(
    () => gestor.exportarReservas([null]),
    { name: "TypeError", message: /objeto válido/ }
  );
});
