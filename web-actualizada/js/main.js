import { CalculadoraPrecios } from "./precios.js";
import { CargadorDatos } from "./datos.js";
import { Catalogo } from "./catalogo.js";

export const EVENTO_BICICLETA_RESERVADA = "ruedalibre:bicicleta-reservada";

const IMAGENES_POR_TIPO = Object.freeze({
  urbana: "img/bici-urbana-800.jpg",
  montaña: "img/bici-montana-800.jpg",
  eléctrica: "img/hero-800.jpg",
});

export function debounce(callback, espera = 1000) {
  if (typeof callback !== "function") {
    throw new TypeError("La función de debounce debe ser una función.");
  }

  let temporizador;
  return (...argumentos) => {
    globalThis.clearTimeout(temporizador);
    temporizador = globalThis.setTimeout(() => callback(...argumentos), espera);
  };
}

export class AppCatalogo {
  static VERSION = "1.0.0";

  constructor({
    doc = globalThis.document,
    fetchFn = globalThis.fetch?.bind(globalThis),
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
    const tablaTarifas = this.doc?.querySelector("#tabla-tarifas");

    try {
      if (typeof this.fetchFn !== "function") {
        throw new TypeError("No hay una función fetch disponible.");
      }
      const respuesta = await this.fetchFn(url);
      if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
      const texto = await respuesta.text();
      const catalogo = new Catalogo(this.cargador.cargarBicis(texto));
      const bicis = catalogo.ordenar("precio", "asc");

      if (this.doc) {
        if (lista) {
          this.#prepararCatalogoInteractivo({ lista, bicis, catalogo, estado });
        }

        if (tablaTarifas) {
          const tabla = this.doc.createElement("table");
          const caption = this.doc.createElement("caption");
          caption.textContent = "Tarifas diarias por bicicleta, IVA incluido";

          const thead = this.doc.createElement("thead");
          const encabezado = this.doc.createElement("tr");
          for (const texto of ["Bicicleta", "Tipo", "Tarifa diaria"]) {
            const th = this.doc.createElement("th");
            th.scope = "col";
            th.textContent = texto;
            encabezado.append(th);
          }
          thead.append(encabezado);

          const tbody = this.doc.createElement("tbody");
          const filas = this.doc.createDocumentFragment();
          for (const bici of bicis) {
            const fila = this.doc.createElement("tr");
            const nombre = this.doc.createElement("th");
            nombre.scope = "row";
            nombre.textContent = bici.nombre;

            const tipo = this.doc.createElement("td");
            tipo.textContent = bici.tipo;

            const tarifa = this.doc.createElement("td");
            tarifa.textContent = `${this.precios.formatoEuro(this.precios.precioFinal(bici.precioDia))} / día`;

            fila.append(nombre, tipo, tarifa);
            filas.append(fila);
          }

          tbody.append(filas);
          tabla.append(caption, thead, tbody);
          tablaTarifas.replaceChildren(tabla);
        }
      }

      if (estado) {
        estado.textContent = `${bicis.length} bicicletas en el catálogo.`;
      }
    } catch (error) {
      const detalle = error instanceof Error ? error.message : "Error desconocido.";
      if (estado) {
        estado.textContent = `No se pudo cargar el catálogo: ${detalle}`;
      }
      console.error("Error al iniciar el catálogo de bicicletas.", error);
    }
  }

  #prepararCatalogoInteractivo({ lista, bicis, catalogo, estado }) {
    const seccion = lista.closest("section");
    if (!seccion) {
      throw new Error("No se encontró la sección del catálogo interactivo.");
    }

    const busqueda = this.doc.createElement("div");
    busqueda.className = "busqueda-catalogo";
    const etiquetaBusqueda = this.doc.createElement("label");
    etiquetaBusqueda.htmlFor = "busqueda-bicis";
    etiquetaBusqueda.textContent = "Buscar bicicletas";
    const campoBusqueda = this.doc.createElement("input");
    campoBusqueda.id = "busqueda-bicis";
    campoBusqueda.type = "search";
    campoBusqueda.autocomplete = "off";
    campoBusqueda.placeholder = "Por nombre, tipo o código";
    busqueda.append(etiquetaBusqueda, campoBusqueda);
    lista.before(busqueda);

    const panel = this.doc.createElement("aside");
    panel.className = "panel-reserva-catalogo";
    panel.setAttribute("aria-labelledby", "titulo-panel-reserva");
    const tituloPanel = this.doc.createElement("h3");
    tituloPanel.id = "titulo-panel-reserva";
    tituloPanel.textContent = "Tu reserva";
    const estadoPanel = this.doc.createElement("p");
    estadoPanel.id = "estado-panel-reserva";
    estadoPanel.setAttribute("role", "status");
    estadoPanel.setAttribute("aria-live", "polite");
    estadoPanel.textContent = "Aún no has añadido bicicletas.";
    const bicisSeleccionadas = this.doc.createElement("ul");
    bicisSeleccionadas.id = "bicis-seleccionadas";
    const enlaceReserva = this.doc.createElement("a");
    enlaceReserva.className = "boton";
    enlaceReserva.href = "reservas2.0.html";
    enlaceReserva.textContent = "Continuar con la reserva";
    panel.append(tituloPanel, estadoPanel, bicisSeleccionadas, enlaceReserva);
    lista.after(panel);

    const renderizar = (resultados) => {
      const tarjetas = this.doc.createDocumentFragment();
      for (const bici of resultados) {
        const articulo = this.doc.createElement("article");
        articulo.className = "tarjeta tarjeta-bicicleta";

        const imagen = this.doc.createElement("img");
        const tipoImagen = bici.tipo.toLocaleLowerCase("es");
        imagen.src = IMAGENES_POR_TIPO[tipoImagen] ?? "img/foto-bici-grande.png";
        const descripcionTipo = tipoImagen === "montaña" ? "de montaña" : tipoImagen;
        imagen.alt = `${bici.nombre}, bicicleta ${descripcionTipo}`;
        imagen.width = 800;
        imagen.height = 450;
        imagen.loading = "lazy";
        imagen.decoding = "async";

        const titulo = this.doc.createElement("h3");
        titulo.textContent = bici.nombre;

        const tipo = this.doc.createElement("p");
        tipo.textContent = `Tipo: ${bici.tipo}`;

        const precio = this.doc.createElement("p");
        precio.textContent = `${this.precios.formatoEuro(this.precios.precioFinal(bici.precioDia))} / día (IVA incluido)`;

        const disponibilidad = this.doc.createElement("p");
        disponibilidad.className = bici.disponible ? "disponible" : "no-disponible";
        disponibilidad.textContent = bici.disponible ? "Disponible" : "No disponible";

        const botonReserva = this.doc.createElement("button");
        botonReserva.type = "button";
        botonReserva.className = "boton";
        botonReserva.dataset.accion = "reservar";
        botonReserva.dataset.bicicletaId = bici.id;
        botonReserva.disabled = !bici.disponible;
        botonReserva.textContent = bici.disponible ? "Reservar" : "No disponible";
        if (bici.disponible) {
          botonReserva.setAttribute("aria-label", `Reservar ${bici.nombre}`);
        }

        articulo.append(imagen, titulo, tipo, precio, disponibilidad, botonReserva);
        tarjetas.append(articulo);
      }

      if (resultados.length === 0) {
        const sinResultados = this.doc.createElement("p");
        sinResultados.className = "catalogo-sin-resultados";
        sinResultados.textContent = "No hay bicicletas que coincidan con la búsqueda.";
        tarjetas.append(sinResultados);
      }

      lista.replaceChildren(tarjetas);
      estado.textContent = `${resultados.length} bicicletas encontradas.`;
    };

    renderizar(bicis);
    const filtrar = debounce((texto) => renderizar(catalogo.buscar(texto)));
    campoBusqueda.addEventListener("input", () => filtrar(campoBusqueda.value));

    const bicicletasPorId = new Map(bicis.map((bici) => [bici.id, bici]));
    const seleccionadas = new Map();
    const TipoEvento = this.doc.defaultView?.CustomEvent ?? globalThis.CustomEvent;
    if (typeof TipoEvento !== "function") {
      throw new TypeError("Este navegador no permite emitir eventos de reserva.");
    }

    seccion.addEventListener(EVENTO_BICICLETA_RESERVADA, (evento) => {
      const bici = bicicletasPorId.get(evento.detail?.bicicletaId);
      if (!bici || !bici.disponible) {
        console.error("El evento de reserva contiene una bicicleta no disponible o desconocida.");
        return;
      }
      if (seleccionadas.has(bici.id)) {
        estadoPanel.textContent = `${bici.nombre} ya está en tu reserva.`;
        return;
      }

      seleccionadas.set(bici.id, bici);
      const elemento = this.doc.createElement("li");
      elemento.textContent = `${bici.nombre} — ${this.precios.formatoEuro(this.precios.precioFinal(bici.precioDia))} / día`;
      bicisSeleccionadas.append(elemento);
      const cantidad = seleccionadas.size;
      estadoPanel.textContent = `${cantidad} bicicleta${cantidad === 1 ? "" : "s"} en tu reserva.`;

      const parametros = new URLSearchParams();
      for (const id of seleccionadas.keys()) {
        parametros.append("bici", id);
      }
      enlaceReserva.href = `reservas2.0.html?${parametros.toString()}`;
    });

    lista.addEventListener("click", (evento) => {
      const boton = evento.target?.closest?.('button[data-accion="reservar"]');
      if (!boton || !lista.contains(boton) || boton.disabled) return;

      lista.dispatchEvent(new TipoEvento(EVENTO_BICICLETA_RESERVADA, {
        bubbles: true,
        detail: { bicicletaId: boton.dataset.bicicletaId },
      }));
    });
  }
}

