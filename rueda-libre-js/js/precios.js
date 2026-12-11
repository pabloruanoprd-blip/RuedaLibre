import { descuentoTotal } from "./descuentos.js";
export const TARIFA_BASE = 20;
export const IVA = 0.21;
const TARIFAS_TIPO = Object.freeze({ urbana: TARIFA_BASE, montana: 25, montaña: 25, electrica: 35, eléctrica: 35 });
const SUPLEMENTOS_EXTRA = Object.freeze({ casco: 2, seguro: 3, cesta: 1.5 });
export function redondear(numero) {
  if (!Number.isFinite(numero)) throw new RangeError("El valor que se quiere redondear debe ser un número finito.");
  return Math.round((numero + Number.EPSILON) * 100) / 100;
}
export function precioFinal(precio, iva = IVA) {
  if (!Number.isFinite(precio) || precio < 0) throw new RangeError("El precio debe ser un número mayor o igual que cero.");
  if (!Number.isFinite(iva) || iva < 0) throw new RangeError("El IVA debe ser un número mayor o igual que cero.");
  return redondear(precio * (1 + iva));
}
export function formatoEuro(cantidad) {
  if (!Number.isFinite(cantidad)) throw new RangeError("La cantidad debe ser un número finito.");
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(cantidad);
}
function contarDiasFinDeSemana(inicio, dias) {
  if (inicio === undefined || inicio === null) return 0;
  const fecha = new Date(`${inicio}T12:00:00`);
  if (Number.isNaN(fecha.getTime())) throw new RangeError("La fecha de inicio no es válida; utiliza YYYY-MM-DD.");
  let total = 0;
  for (let i = 0; i < dias; i++) { const dia = new Date(fecha); dia.setDate(fecha.getDate() + i); if (dia.getDay() === 0 || dia.getDay() === 6) total++; }
  return total;
}
/**
 * Presupuesto antes de IVA. Tramos: 1-2 días tarifa completa; 3-6 días -5%;
 * 7 o más días -10%. Se aplica un 10% por cada día de sábado/domingo.
 * `inicio`, `socio` y `temporada` son opciones adicionales compatibles con la interfaz.
 */
export function calcularPresupuesto({ dias, tipo, extras = [], inicio, socio = false, temporada = "alta" } = {}) {
  if (!Number.isInteger(dias) || dias < 1 || dias > 365) throw new RangeError("Los días deben ser un entero entre 1 y 365.");
  if (typeof tipo !== "string" || !Object.hasOwn(TARIFAS_TIPO, tipo.toLocaleLowerCase("es"))) throw new RangeError("Tipo no válido. Usa urbana, montaña o eléctrica.");
  if (!Array.isArray(extras)) throw new RangeError("Los extras deben proporcionarse en un array.");
  if (typeof socio !== "boolean") throw new RangeError("El indicador de socio debe ser true o false.");
  if (!["alta", "baja"].includes(temporada)) throw new RangeError("La temporada debe ser alta o baja.");
  const clave = tipo.toLocaleLowerCase("es");
  const tarifa = TARIFAS_TIPO[clave];
  const base = tarifa * dias;
  let costeExtras = 0;
  for (const extra of extras) {
    if (typeof extra !== "string" || !Object.hasOwn(SUPLEMENTOS_EXTRA, extra.toLocaleLowerCase("es"))) throw new RangeError(`Extra no válido: ${String(extra)}. Usa casco, seguro o cesta.`);
    costeExtras += SUPLEMENTOS_EXTRA[extra.toLocaleLowerCase("es")];
  }
  const diasFinDeSemana = contarDiasFinDeSemana(inicio, dias);
  const suplementoFinDeSemana = tarifa * diasFinDeSemana * 0.10;
  const subtotal = base + suplementoFinDeSemana + costeExtras * dias;
  const totalConDescuentos = descuentoTotal(subtotal, { dias, socio, temporada });
  return redondear(totalConDescuentos);
}
