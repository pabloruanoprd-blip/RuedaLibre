import { AppCatalogo } from "./js/main.js";
import { CargadorDatos } from "./js/datos.js";
import { Catalogo } from "./js/catalogo.js";
import { CalculadoraPrecios } from "./js/precios.js";
import { GestorReservas } from "./js/reservas.js";

const doc = globalThis.document;
const datosUrl = "data/bicis.json";

function crearSeccionCatalogo({ id, titulo, tipo }) {
  const main = doc.querySelector("main");
  if (!main) return false;

  const seccion = doc.createElement("section");
  seccion.setAttribute("aria-labelledby", `${id}-titulo`);

  const encabezado = doc.createElement("h2");
  encabezado.id = `${id}-titulo`;
  encabezado.textContent = titulo;

  const estado = doc.createElement("p");
  estado.id = "estado-catalogo";
  estado.setAttribute("aria-live", "polite");
  estado.textContent = "Cargando bicicletas…";

  seccion.append(encabezado, estado);
  if (tipo === "tarjetas") {
    const lista = doc.createElement("div");
    lista.id = "lista-bicis";
    lista.className = "tarjetas";
    seccion.append(lista);
  } else {
    const tabla = doc.createElement("div");
    tabla.id = "tabla-tarifas";
    tabla.className = "tabla-contenedor";
    seccion.append(tabla);
  }
  main.append(seccion);
  return true;
}

async function cargarBicicletas() {
  if (typeof globalThis.fetch !== "function") {
    throw new Error("Este navegador no permite cargar el catálogo de bicicletas.");
  }
  const respuesta = await globalThis.fetch(datosUrl);
  if (!respuesta.ok) throw new Error(`El servidor respondió con HTTP ${respuesta.status}.`);
  const texto = await respuesta.text();
  return new Catalogo(new CargadorDatos().cargarBicis(texto)).ordenar("precio", "asc");
}

async function prepararReservas() {
  const formulario = doc.querySelector(".formulario");
  if (!formulario) return;
  const bicisSolicitadas = new Set(
    new URLSearchParams(doc.defaultView.location.search).getAll("bici")
  );

  const estado = formulario.querySelector("#estado-reserva") ?? doc.createElement("p");
  estado.setAttribute("role", "status");
  estado.setAttribute("aria-live", "polite");
  if (!estado.isConnected) formulario.append(estado);
  const botonEnviar = formulario.querySelector('button[type="submit"]');
  if (botonEnviar) botonEnviar.disabled = true;

  try {
    const bicis = await cargarBicicletas();
    const precios = new CalculadoraPrecios();
    const gestor = new GestorReservas();
    const grupo = doc.createElement("fieldset");
    const leyenda = doc.createElement("legend");
    leyenda.textContent = "Bicicletas disponibles";
    grupo.append(leyenda);

    for (const bici of bicis) {
      if (!bici.disponible) continue;

      const etiqueta = doc.createElement("label");
      const casilla = doc.createElement("input");
      casilla.type = "checkbox";
      casilla.name = "bicis";
      casilla.value = bici.id;
      casilla.id = `bici-${bici.id}`;
      casilla.checked = bicisSolicitadas.has(bici.id);

      const descripcion = doc.createElement("span");
      descripcion.textContent = `${bici.nombre} — ${precios.formatoEuro(precios.precioFinal(bici.precioDia))} / día`;
      etiqueta.append(casilla, descripcion);
      grupo.append(etiqueta);
    }

    const fechaInicio = formulario.querySelector("#fecha");
    const nombre = formulario.querySelector("#nombre");
    const etiquetaComentarios = formulario.querySelector('label[for="comentarios"]');
    if (!fechaInicio || !nombre || !etiquetaComentarios) {
      throw new Error("Faltan campos necesarios (nombre, fecha o comentarios) en el formulario de reservas.");
    }

    const etiquetaFin = doc.createElement("label");
    etiquetaFin.htmlFor = "fecha-fin";
    etiquetaFin.textContent = "Día de devolución";

    const fechaFin = doc.createElement("input");
    fechaFin.id = "fecha-fin";
    fechaFin.name = "fin";
    fechaFin.type = "date";
    fechaFin.required = true;
    const actualizarFechaMinima = () => {
      fechaFin.min = fechaInicio.value;
      if (fechaFin.value && fechaFin.value < fechaInicio.value) fechaFin.value = "";
    };
    fechaInicio.addEventListener("change", actualizarFechaMinima);
    actualizarFechaMinima();

    etiquetaComentarios.before(grupo, etiquetaFin, fechaFin);

    const reservaJson = doc.createElement("input");
    reservaJson.type = "hidden";
    reservaJson.name = "reserva";
    reservaJson.id = "reserva-json";
    formulario.append(reservaJson);

    formulario.addEventListener("submit", (evento) => {
      try {
        const reserva = gestor.crearReserva({
          id: `RL-${Date.now()}`,
          cliente: nombre.value,
          bicis: [...formulario.querySelectorAll('input[name="bicis"]:checked')].map((casilla) => casilla.value),
          inicio: fechaInicio.value,
          fin: fechaFin.value,
          estado: "pendiente",
        });
        reservaJson.value = gestor.exportarReservas([reserva]);
        estado.textContent = "Solicitud validada. Se abrirá el correo para enviarla.";
      } catch (error) {
        evento.preventDefault();
        if (error instanceof RangeError) {
          estado.textContent = `No se pudo validar la reserva: ${error.message}`;
          return;
        }
        console.error("Error inesperado al validar la reserva.", error);
        estado.textContent = "Ocurrió un error inesperado al preparar la reserva. Inténtalo de nuevo más tarde.";
      }
    });
    if (botonEnviar) botonEnviar.disabled = false;
  } catch (error) {
    const detalle = error instanceof Error ? error.message : "Error desconocido.";
    estado.textContent = `No se pudo preparar la reserva: ${detalle} Puedes enviar la solicitud básica; indica el modelo y las fechas en Comentarios.`;
    console.error("Error al preparar el formulario de reservas.", error);
    if (botonEnviar) botonEnviar.disabled = false;
  }
}

if (doc) {
  const pagina = doc.defaultView.location.pathname.split("/").pop();

  if (pagina === "servicios2.0.html") {
    crearSeccionCatalogo({
      id: "flota",
      titulo: "Bicicletas de alquiler",
      tipo: "tarjetas",
    });
    const app = new AppCatalogo({ doc });
    app.pintarCabecera();
    void app.iniciarCatalogo(datosUrl);
  } else if (pagina === "tarifas2.0.html") {
    crearSeccionCatalogo({
      id: "tarifas-bicis",
      titulo: "Tarifas diarias por bicicleta",
      tipo: "tabla",
    });
    const app = new AppCatalogo({ doc });
    app.pintarCabecera();
    void app.iniciarCatalogo(datosUrl);
  } else if (pagina === "reservas2.0.html") {
    void prepararReservas();
  }
}
