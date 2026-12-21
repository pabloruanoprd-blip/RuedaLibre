import assert from "node:assert/strict";
import test from "node:test";
import { CalculadoraPrecios } from "../js/precios.js";

const precios = new CalculadoraPrecios();

test("calcula el total del alquiler con IVA para todas las bicicletas y días", () => {
  const total = precios.calcularPrecioAlquiler({
    bicis: [{ precioDia: 20 }, { precioDia: 35 }],
    dias: 2,
  });

  assert.equal(total, 133.1);
  assert.match(precios.formatoEuro(total), /133,10/);
});

test("rechaza alquileres sin bicicletas, duración inválida o tarifas incorrectas", () => {
  assert.throws(() => precios.calcularPrecioAlquiler({ bicis: [], dias: 1 }), RangeError);
  assert.throws(() => precios.calcularPrecioAlquiler({ bicis: [{ precioDia: 20 }], dias: 0 }), RangeError);
  assert.throws(() => precios.calcularPrecioAlquiler({ bicis: [{ precioDia: -1 }], dias: 1 }), RangeError);
});
