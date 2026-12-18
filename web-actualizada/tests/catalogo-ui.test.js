import assert from "node:assert/strict";
import test from "node:test";
import { debounce } from "../js/main.js";

test("debounce conserva solo el último valor recibido durante la espera", async () => {
  const valores = [];
  const actualizar = debounce((valor) => valores.push(valor), 20);

  actualizar("m");
  actualizar("mo");
  actualizar("montaña");
  await new Promise((resolver) => setTimeout(resolver, 40));

  assert.deepEqual(valores, ["montaña"]);
});
