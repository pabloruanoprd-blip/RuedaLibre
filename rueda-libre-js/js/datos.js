/** Parseo controlado de JSON: devuelve el resultado o lanza un error claro. */
export class CargadorDatos {
  parseSeguro(texto) {
    if (typeof texto !== "string") {
      throw new TypeError("El contenido JSON debe ser un texto.");
    }
    try {
      return JSON.parse(texto);
    } catch {
      throw new SyntaxError("No se pudo interpretar el JSON: comprueba su sintaxis.");
    }
  }

  cargarBicis(texto) {
    const datos = this.parseSeguro(texto);
    if (!Array.isArray(datos)) {
      throw new TypeError("El archivo de bicicletas debe contener un array.");
    }

    const ids = new Set();
    return datos.map((bici) => {
      if (
        !bici ||
        typeof bici.id !== "string" ||
        !bici.id.trim() ||
        typeof bici.nombre !== "string" ||
        !bici.nombre.trim() ||
        typeof bici.tipo !== "string" ||
        !bici.tipo.trim() ||
        !Number.isFinite(bici.precioDia) ||
        bici.precioDia < 0 ||
        typeof bici.disponible !== "boolean"
      ) {
        throw new TypeError(
          "Cada bicicleta debe incluir id, nombre, tipo, precioDia y disponible con valores válidos."
        );
      }

      const id = bici.id.trim();
      if (ids.has(id)) {
        throw new TypeError(`Hay un identificador de bicicleta repetido: ${id}.`);
      }
      ids.add(id);

      return {
        ...bici,
        id,
        nombre: bici.nombre.trim(),
        tipo: bici.tipo.trim(),
      };
    });
  }
}
