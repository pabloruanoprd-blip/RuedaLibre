/** Descuentos puros: no modifican los argumentos recibidos. */

export function porDuracion(dias) { return dias >= 7 ? 0.10 : dias >= 3 ? 0.05 : 0; }
export function porSocio(esSocio = false) { return esSocio === true ? 0.10 : 0; }
export function porTemporada(temporada = "alta") { return temporada === "baja" ? 0.05 : 0; }

/** Aplica los descuentos en el orden: duración, socio y temporada. */

export function descuentoTotal(precio, { dias, socio = false, temporada = "alta" } = {}) {
  if (!Number.isFinite(precio) || precio < 0) throw new RangeError("El precio debe ser un número mayor o igual que cero.");
  let resultado = precio;
  for (const descuento of [porDuracion(dias), porSocio(socio), porTemporada(temporada)]) resultado *= (1 - descuento);
  return resultado;
}
