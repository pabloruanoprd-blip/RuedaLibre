/** Devuelve una copia ordenada; nunca altera el array original. */

export class Catalogo {
  #bicis;

  constructor(bicis = []) {
    if (!Array.isArray(bicis)) {
      throw new TypeError("El catálogo debe ser un array.");
    }
    this.#bicis = bicis.map((bici) => ({ ...bici }));
  }

  get todas() {
    return this.#bicis.map((bici) => ({ ...bici }));
  }

  ordenar(criterio = "precio", direccion = "asc", lista = this.#bicis) {
    if (!Array.isArray(lista)) {
      throw new TypeError("El catálogo debe ser un array.");
    }
    if (!["asc", "desc"].includes(direccion)) {
      throw new RangeError("La dirección debe ser asc o desc.");
    }
    const signo = direccion === "desc" ? -1 : 1;

    return [...lista].sort((a, b) => {
      const va = criterio === "nombre" ? a.nombre : criterio === "precio" ? a.precioDia : a[criterio];
      const vb = criterio === "nombre" ? b.nombre : criterio === "precio" ? b.precioDia : b[criterio];
      if (typeof va === "string") {
        return va.localeCompare(vb, "es", { sensitivity: "base" }) * signo;
      }
      return (va - vb) * signo;
    });
  }

  buscar(texto, lista = this.#bicis) {
    if (!Array.isArray(lista)) {
      throw new TypeError("El catálogo debe ser un array.");
    }
    const normalizar = (valor) =>
      String(valor)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es");

    const termino = normalizar(texto ?? "").trim();
    if (!termino) return [...lista];

    return lista.filter((b) =>
      [b.nombre, b.tipo, b.id].some((valor) => normalizar(valor).includes(termino))
    );
  }

  paginar(pagina = 1, porPagina = 4, lista = this.#bicis) {
    if (!Array.isArray(lista)) {
      throw new TypeError("Los elementos deben ser un array.");
    }
    if (!Number.isInteger(pagina) || pagina < 1 || !Number.isInteger(porPagina) || porPagina < 1) {
      throw new RangeError("La página y el tamaño deben ser enteros positivos.");
    }
    const inicio = (pagina - 1) * porPagina;
    return {
      elementos: lista.slice(inicio, inicio + porPagina),
      pagina,
      porPagina,
      total: lista.length,
      totalPaginas: Math.ceil(lista.length / porPagina),
    };
  }
}
