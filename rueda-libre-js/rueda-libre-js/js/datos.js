/** Parseo controlado de JSON: devuelve el resultado o lanza un error claro. */
export function parseSeguro(texto) {

  if (typeof texto !== "string") throw new TypeError("El contenido JSON debe ser un texto.");
  try { return JSON.parse(texto); }
  catch { throw new SyntaxError("No se pudo interpretar el JSON: comprueba su sintaxis."); }
  
}
export function cargarBicis(texto) {

  const datos = parseSeguro(texto);

  if (!Array.isArray(datos)) throw new TypeError("El archivo de bicicletas debe contener un array.");

  const ids = new Set();

  for (const bici of datos) {

    if (!bici || typeof bici.id !== "string" || !bici.id.trim() || typeof bici.nombre !== "string" || typeof bici.tipo !== "string" || !Number.isFinite(bici.precioDia) || bici.precioDia < 0 || typeof bici.disponible !== "boolean") throw new TypeError("Cada bicicleta debe incluir id, nombre, tipo, precioDia y disponible con valores válidos.");
    if (ids.has(bici.id)) throw new TypeError(`Hay un identificador de bicicleta repetido: ${bici.id}.`);
    ids.add(bici.id);

  }

  return datos.map(bici => ({ ...bici }));
}
