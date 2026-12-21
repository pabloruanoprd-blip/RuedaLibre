import assert from "node:assert/strict";
import test from "node:test";
import { calcularDiasAlquiler, GestorReservas } from "../js/reservas.js";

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

test("calcula los días entre recogida y devolución y rechaza intervalos inválidos", () => {
  assert.equal(calcularDiasAlquiler("2026-12-18", "2026-12-20"), 2);
  assert.equal(
    calcularDiasAlquiler("2026-12-18T00:00:00.000Z", "2026-12-20T00:00:00.000Z"),
    2
  );
  assert.throws(
    () => calcularDiasAlquiler("2026-12-20", "2026-12-20"),
    { name: "RangeError", message: /posterior a la fecha de recogida/ }
  );
  assert.throws(
    () => calcularDiasAlquiler("2026-02-30", "2026-03-02"),
    { name: "RangeError", message: /fechas de alquiler deben ser válidas/ }
  );
});

test("permite citas sin bicicletas y exige una para el alquiler", () => {
  const cita = gestor.crearReserva({
    id: "RL-TALLER",
    cliente: "Ana Pérez",
    tipo: "taller",
    bicis: [],
    inicio: "2026-12-18",
    fin: "2026-12-18",
    estado: "pendiente",
  });

  assert.equal(cita.tipo, "taller");
  assert.deepEqual(cita.bicis, []);
  assert.throws(
    () => gestor.crearReserva({
      id: "RL-SIN-BICI",
      cliente: "Ana Pérez",
      tipo: "alquiler_bici",
      bicis: [],
      inicio: "2026-12-18",
      fin: "2026-12-20",
      estado: "pendiente",
    }),
    { name: "RangeError", message: /alquiler debe incluir bicicletas válidas/ }
  );
});
