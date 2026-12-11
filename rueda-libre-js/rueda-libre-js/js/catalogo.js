/** Devuelve una copia ordenada; nunca altera el array original. */
export function ordenar(bicis, criterio = "precio", direccion = "asc") {
  if (!Array.isArray(bicis)) throw new TypeError("El catálogo debe ser un array.");
  const signo = direccion === "desc" ? -1 : 1;
  if (!["asc", "desc"].includes(direccion)) throw new RangeError("La dirección debe ser asc o desc.");
  return [...bicis].sort((a, b) => {
    const va = criterio === "nombre" ? a.nombre : criterio === "precio" ? a.precioDia : a[criterio];
    const vb = criterio === "nombre" ? b.nombre : criterio === "precio" ? b.precioDia : b[criterio];
    if (typeof va === "string") return va.localeCompare(vb, "es", { sensitivity: "base" }) * signo;
    return (va - vb) * signo;
  });
}
export function buscar(bicis, texto) {
  if (!Array.isArray(bicis)) throw new TypeError("El catálogo debe ser un array.");
  const normalizar = valor => String(valor).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
  const termino = normalizar(texto ?? "").trim();
  if (!termino) return [...bicis];
  return bicis.filter(b => [b.nombre, b.tipo, b.id].some(valor => normalizar(valor).includes(termino)));
}
export function paginar(elementos, pagina = 1, porPagina = 4) {
  if (!Array.isArray(elementos)) throw new TypeError("Los elementos deben ser un array.");
  if (!Number.isInteger(pagina) || pagina < 1 || !Number.isInteger(porPagina) || porPagina < 1) throw new RangeError("La página y el tamaño deben ser enteros positivos.");
  const inicio = (pagina - 1) * porPagina;
  return { elementos: elementos.slice(inicio, inicio + porPagina), pagina, porPagina, total: elementos.length, totalPaginas: Math.ceil(elementos.length / porPagina) };
}
