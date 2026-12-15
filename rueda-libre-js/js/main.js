import { CalculadoraPrecios } from "./precios.js";
import { CargadorDatos } from "./datos.js";
import { Catalogo } from "./catalogo.js";

export class AppCatalogo {
  static VERSION = "1.0.0";

  constructor({
    doc = globalThis.document,
    fetchFn = globalThis.fetch,
    cargador = new CargadorDatos(),
    precios = new CalculadoraPrecios(),
  } = {}) {
    this.doc = doc;
    this.fetchFn = fetchFn;
    this.cargador = cargador;
    this.precios = precios;
  }

  pintarCabecera() {
    console.info(`Rueda Libre · versión ${AppCatalogo.VERSION}`);
    const versionEl = this.doc?.querySelector("#version-app");
    const anioEl = this.doc?.querySelector("#anio");
    const precioEl = this.doc?.querySelector("#precio-bici");

    if (versionEl) versionEl.textContent = AppCatalogo.VERSION;
    if (anioEl) anioEl.textContent = String(new Date().getFullYear());
    if (precioEl) {
      precioEl.textContent = this.precios.formatoEuro(
        this.precios.precioFinal(CalculadoraPrecios.TARIFA_BASE)
      );
    }
  }

  async iniciarCatalogo(url = "data/bicis.json") {
    const estado = this.doc?.querySelector("#estado-catalogo");
    const lista = this.doc?.querySelector("#lista-bicis");

    try {
      if (typeof this.fetchFn !== "function") {
        throw new TypeError("No hay una función fetch disponible.");
      }
      const respuesta = await this.fetchFn(url);
      if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
      const texto = await respuesta.text();
      const catalogo = new Catalogo(this.cargador.cargarBicis(texto));
      const bicis = catalogo.ordenar("precio", "asc");

      if (lista && this.doc) {
        lista.replaceChildren(
          ...bicis.map((bici) => {
            const articulo = this.doc.createElement("article");
            articulo.className = "bici";

            const titulo = this.doc.createElement("h3");
            titulo.textContent = bici.nombre;

            const tipo = this.doc.createElement("p");
            tipo.textContent = `Tipo: ${bici.tipo}`;

            const precio = this.doc.createElement("p");
            precio.textContent = `${this.precios.formatoEuro(this.precios.precioFinal(bici.precioDia))} / día (IVA incluido)`;

            const disponibilidad = this.doc.createElement("p");
            disponibilidad.className = bici.disponible ? "disponible" : "no-disponible";
            disponibilidad.textContent = bici.disponible ? "Disponible" : "No disponible";

            articulo.append(titulo, tipo, precio, disponibilidad);
            return articulo;
          })
        );
      }

      if (estado) {
        estado.textContent = `${bicis.length} bicicletas en el catálogo.`;
      }
    } catch (error) {
      if (estado) {
        estado.textContent = `No se pudo cargar el catálogo: ${error.message}`;
      }
      console.error(error);
    }
  }
}
