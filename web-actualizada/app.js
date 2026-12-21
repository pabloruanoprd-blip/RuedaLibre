import { AppCatalogo } from "./js/main.js";
import { CargadorDatos } from "./js/datos.js";
import { Catalogo } from "./js/catalogo.js";
import { CalculadoraPrecios } from "./js/precios.js";
import { calcularDiasAlquiler, GestorReservas } from "./js/reservas.js";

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

  const estado = formulario.querySelector("#estado-reserva") ?? doc.createElement("p");
  estado.setAttribute("role", "status");
  estado.setAttribute("aria-live", "polite");
  estado.setAttribute("aria-atomic", "true");
  if (!estado.isConnected) formulario.append(estado);

  const resumenPrecio = formulario.querySelector("#resumen-precio");
  const botonEnviar = formulario.querySelector('button[type="submit"]');
  if (botonEnviar) botonEnviar.disabled = true;

  const fechaInicio = formulario.querySelector("#fecha");
  const nombre = formulario.querySelector("#nombre");
  const correo = formulario.querySelector("#correo");
  const telefono = formulario.querySelector("#telefono");
  const etiquetaComentarios = formulario.querySelector('label[for="comentarios"]');
  const etiquetaFechaInicio = formulario.querySelector('label[for="fecha"]');
  const tipoAlquiler = formulario.querySelector('input[name="tipo_reserva"][value="alquiler_bici"]');
  if (!fechaInicio || !nombre || !correo || !telefono || !etiquetaComentarios || !etiquetaFechaInicio || !tipoAlquiler) {
    estado.textContent = "No se pudo preparar el formulario: faltan campos necesarios.";
    console.error("Faltan campos necesarios en el formulario de reservas.");
    return;
  }
  tipoAlquiler.disabled = true;

  const ahora = new Date();
  const hoy = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
  fechaInicio.min = hoy;

  const grupo = doc.createElement("fieldset");
  grupo.hidden = true;
  grupo.disabled = true;
  const leyenda = doc.createElement("legend");
  leyenda.textContent = "Bicicletas disponibles";
  grupo.append(leyenda);

  const etiquetaFin = doc.createElement("label");
  etiquetaFin.htmlFor = "fecha-fin";
  etiquetaFin.textContent = "Día de devolución";
  etiquetaFin.hidden = true;

  const fechaFin = doc.createElement("input");
  fechaFin.id = "fecha-fin";
  fechaFin.name = "fin";
  fechaFin.type = "date";
  fechaFin.disabled = true;
  fechaFin.setAttribute("aria-describedby", "estado-reserva");
  const seccionDetalles = etiquetaComentarios.closest("fieldset");
  if (!seccionDetalles) {
    estado.textContent = "No se pudo preparar el formulario: falta la sección de fechas.";
    console.error("No se encontró el grupo de fecha y detalles en el formulario.");
    return;
  }
  etiquetaComentarios.before(etiquetaFin, fechaFin);
  seccionDetalles.after(grupo);

  const actualizarFechas = () => {
    fechaFin.min = fechaInicio.value || hoy;
    if (fechaFin.value && fechaFin.value < fechaInicio.value) fechaFin.value = "";
    if (fechaFin.value && fechaFin.value <= fechaInicio.value) {
      fechaFin.setCustomValidity("La devolución debe ser al menos un día después de la recogida.");
    } else {
      fechaFin.setCustomValidity("");
    }
  };
  fechaInicio.addEventListener("change", actualizarFechas);
  fechaFin.addEventListener("change", actualizarFechas);

  const obtenerCasillas = () => [...grupo.querySelectorAll('input[name="bicis"]')];
  const actualizarValidacionBicis = () => {
    const casillas = obtenerCasillas();
    casillas.forEach((casilla) => casilla.setCustomValidity(""));
    if (tipoAlquiler.checked && casillas[0] && !casillas.some((casilla) => casilla.checked)) {
      casillas[0].setCustomValidity("Selecciona al menos una bicicleta para el alquiler.");
    }
  };
  const textoResumenPrecio = () => {
    const tipo = formulario.querySelector('input[name="tipo_reserva"]:checked')?.value;
    if (tipo === "alquiler_bici") return "El precio estimado se calculará al validar la solicitud.";
    if (tipo === "revision_compra") return "La revisión por primera compra es gratuita.";
    return "El precio del taller se confirmará antes de realizar cualquier reparación.";
  };
  const actualizarTipoReserva = () => {
    const esAlquiler = tipoAlquiler.checked;
    grupo.hidden = !esAlquiler;
    grupo.disabled = !esAlquiler;
    etiquetaFin.hidden = !esAlquiler;
    fechaFin.disabled = !esAlquiler;
    fechaFin.required = esAlquiler;
    etiquetaFechaInicio.textContent = esAlquiler ? "Día de recogida" : "Día preferido";
    actualizarFechas();
    actualizarValidacionBicis();

    if (resumenPrecio) {
      resumenPrecio.textContent = textoResumenPrecio();
    }
  };
  formulario.querySelectorAll('input[name="tipo_reserva"]').forEach((opcion) => {
    opcion.addEventListener("change", actualizarTipoReserva);
  });
  grupo.addEventListener("change", actualizarValidacionBicis);
  formulario.addEventListener("invalid", (evento) => {
    const control = evento.target;
    if (!control || typeof control.validationMessage !== "string") return;
    const etiqueta = control.labels?.[0]?.textContent.trim() || "un campo obligatorio";
    let mensaje = control.validationMessage;
    if (control.validity.valueMissing) {
      mensaje = control.name === "privacidad"
        ? "Acepta el uso de tus datos para enviar la solicitud."
        : control.type === "radio"
          ? "Selecciona el tipo de solicitud."
          : control.id === "fecha-fin"
            ? "Selecciona el día de devolución."
            : "Completa este campo obligatorio.";
    } else if (control.validity.typeMismatch && control.type === "email") {
      mensaje = "Introduce una dirección de correo electrónico válida.";
    } else if (control.validity.patternMismatch && control.id === "telefono") {
      mensaje = "Introduce un teléfono español válido de 9 dígitos; puedes añadir el prefijo +34.";
    } else if (control.validity.tooShort) {
      mensaje = `Introduce al menos ${control.minLength} caracteres.`;
    } else if (control.validity.rangeUnderflow && control.type === "date") {
      mensaje = "Elige una fecha de hoy o posterior.";
    }
    estado.textContent = `Revisa ${etiqueta}: ${mensaje}`;
  }, true);

  const bicisSolicitadas = new Set(
    new URLSearchParams(doc.defaultView.location.search).getAll("bici")
  );
  const bicicletasDisponibles = new Map();
  const reservaJson = doc.createElement("input");
  reservaJson.type = "hidden";
  reservaJson.name = "reserva";
  reservaJson.id = "reserva-json";
  formulario.append(reservaJson);

  const precios = new CalculadoraPrecios();
  const gestor = new GestorReservas();
  formulario.addEventListener("input", () => {
    estado.textContent = "";
    reservaJson.value = "";
    if (resumenPrecio) resumenPrecio.textContent = textoResumenPrecio();
  });
  formulario.addEventListener("change", () => {
    estado.textContent = "";
    reservaJson.value = "";
    if (resumenPrecio) resumenPrecio.textContent = textoResumenPrecio();
  });
  formulario.addEventListener("reset", () => {
    globalThis.setTimeout(() => {
      estado.textContent = "";
      reservaJson.value = "";
      actualizarTipoReserva();
    }, 0);
  });
  formulario.addEventListener("submit", (evento) => {
    try {
      const tipo = formulario.querySelector('input[name="tipo_reserva"]:checked')?.value;
      const esAlquiler = tipo === "alquiler_bici";
      const seleccionadas = esAlquiler
        ? obtenerCasillas()
          .filter((casilla) => casilla.checked)
          .map((casilla) => bicicletasDisponibles.get(casilla.value))
          .filter(Boolean)
        : [];
      const dias = esAlquiler ? calcularDiasAlquiler(fechaInicio.value, fechaFin.value) : 0;
      const precioTotal = esAlquiler
        ? precios.calcularPrecioAlquiler({ bicis: seleccionadas, dias })
        : null;
      const reserva = gestor.crearReserva({
        id: `RL-${Date.now()}`,
        cliente: nombre.value,
        tipo,
        bicis: seleccionadas.map((bici) => bici.id),
        inicio: fechaInicio.value,
        fin: esAlquiler ? fechaFin.value : fechaInicio.value,
        estado: "pendiente",
      });
      const solicitud = {
        ...reserva,
        correo: correo.value.trim(),
        telefono: telefono.value.trim(),
        franja: formulario.querySelector("#franja")?.value ?? "",
        comentarios: formulario.querySelector("#comentarios")?.value.trim() ?? "",
        diasAlquiler: dias || null,
        precioEstimado: precioTotal,
        moneda: "EUR",
      };
      reservaJson.value = gestor.exportarReservas([solicitud]);

      if (resumenPrecio) {
        resumenPrecio.textContent = esAlquiler
          ? `Precio estimado para ${dias} día${dias === 1 ? "" : "s"}: ${precios.formatoEuro(precioTotal)} (IVA incluido).`
          : tipo === "revision_compra"
            ? "Precio de la revisión: gratis."
            : "El precio del taller se confirmará antes de realizar cualquier reparación.";
      }
      estado.textContent = "Solicitud validada. Se abrirá el correo para revisarla y enviarla.";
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

  actualizarTipoReserva();

  try {
    const bicis = await cargarBicicletas();
    for (const bici of bicis.filter((item) => item.disponible)) {
      bicicletasDisponibles.set(bici.id, bici);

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

    if (bicicletasDisponibles.size === 0) {
      tipoAlquiler.disabled = true;
      estado.textContent = "No hay bicicletas disponibles para reservar en este momento.";
    } else {
      tipoAlquiler.disabled = false;
    }
    actualizarTipoReserva();
    if (botonEnviar) botonEnviar.disabled = false;
  } catch (error) {
    const detalle = error instanceof Error ? error.message : "Error desconocido.";
    tipoAlquiler.disabled = true;
    estado.textContent = `No se pudo cargar el catálogo de bicicletas: ${detalle} Puedes solicitar una cita de taller o revisión.`;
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
