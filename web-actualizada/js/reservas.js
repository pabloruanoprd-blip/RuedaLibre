import { CargadorDatos } from "./datos.js";

export function calcularDiasAlquiler(inicio, fin) {
  const obtenerFecha = (valor) => {
    if (typeof valor !== "string") return null;
    const soloFecha = /^\d{4}-\d{2}-\d{2}$/.test(valor);
    const fechaTexto = soloFecha ? valor : /^\d{4}-\d{2}-\d{2}T/.test(valor) ? valor.slice(0, 10) : null;
    if (!fechaTexto) return null;

    const fecha = new Date(`${fechaTexto}T00:00:00.000Z`);
    if (
      Number.isNaN(fecha.getTime()) ||
      fecha.toISOString().slice(0, 10) !== fechaTexto ||
      (!soloFecha && Number.isNaN(new Date(valor).getTime()))
    ) {
      return null;
    }
    return fecha.getTime();
  };

  const fechaInicio = obtenerFecha(inicio);
  const fechaFin = obtenerFecha(fin);
  if (fechaInicio === null || fechaFin === null) {
    throw new RangeError("Las fechas de alquiler deben ser válidas y estar en formato YYYY-MM-DD.");
  }

  const dias = (fechaFin - fechaInicio) / 86_400_000;
  if (!Number.isInteger(dias) || dias < 1) {
    throw new RangeError("La fecha de devolución debe ser posterior a la fecha de recogida.");
  }
  return dias;
}

export class GestorReservas {
  static ESTADOS_VALIDOS = Object.freeze(["pendiente", "confirmada", "cancelada", "finalizada"]);
  static TIPOS_VALIDOS = Object.freeze(["taller", "alquiler_bici", "revision_compra"]);
  #cargador;

  constructor(cargador = new CargadorDatos()) {
    this.#cargador = cargador;
  }

  #esFechaISOValida(valor) {
    if (typeof valor !== "string") return false;
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return false;
    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
      return fecha.toISOString().slice(0, 10) === valor;
    }
    return fecha.toISOString() === valor;
  }

  crearReserva({ id, cliente, bicis, inicio, fin, estado, tipo } = {}) {
    const tipoRecibido = tipo ?? (Array.isArray(bicis) && bicis.length ? "alquiler_bici" : "taller");
    const tipoReserva = tipoRecibido === "alquiler_ebike" ? "alquiler_bici" : tipoRecibido;
    const bicicletas = bicis ?? [];

    if (typeof id !== "string" || !id.trim()) {
      throw new RangeError("La reserva necesita un id no vacío.");
    }
    if (typeof cliente !== "string" || !cliente.trim()) {
      throw new RangeError("El cliente debe ser un texto no vacío.");
    }
    if (!GestorReservas.TIPOS_VALIDOS.includes(tipoReserva)) {
      throw new RangeError("Tipo de reserva no válido: taller, alquiler_bici o revision_compra.");
    }
    if (
      !Array.isArray(bicicletas) ||
      bicicletas.some((b) => typeof b !== "string" || !b.trim()) ||
      (tipoReserva === "alquiler_bici" && bicicletas.length === 0) ||
      (tipoReserva !== "alquiler_bici" && bicicletas.length > 0)
    ) {
      throw new RangeError("El alquiler debe incluir bicicletas válidas y las citas de taller no deben incluirlas.");
    }
    if (!this.#esFechaISOValida(inicio)) {
      throw new RangeError("La fecha de inicio debe ser válida y estar en formato ISO (YYYY-MM-DD o fecha-hora UTC).");
    }
    if (!this.#esFechaISOValida(fin)) {
      throw new RangeError("La fecha de fin debe ser válida y estar en formato ISO (YYYY-MM-DD o fecha-hora UTC).");
    }

    const fechaInicio = new Date(inicio);
    const fechaFin = new Date(fin);
    if (fechaFin < fechaInicio) {
      throw new RangeError("La fecha de fin no puede ser anterior a la fecha de inicio.");
    }
    if (tipoReserva === "alquiler_bici") calcularDiasAlquiler(inicio, fin);
    if (!GestorReservas.ESTADOS_VALIDOS.includes(estado)) {
      throw new RangeError("Estado no válido: pendiente, confirmada, cancelada o finalizada.");
    }

    return {
      id: id.trim(),
      cliente: cliente.trim(),
      tipo: tipoReserva,
      bicis: bicicletas.map((b) => b.trim()),
      inicio: fechaInicio.toISOString(),
      fin: fechaFin.toISOString(),
      estado,
    };
  }

  exportarReservas(reservas) {
    if (!Array.isArray(reservas)) {
      throw new TypeError("Las reservas deben proporcionarse en un array.");
    }
    return JSON.stringify(
      reservas.map((reserva) => {
        if (!reserva || typeof reserva !== "object" || Array.isArray(reserva)) {
          throw new TypeError("Cada reserva debe ser un objeto válido.");
        }
        const validada = this.crearReserva(reserva);
        return {
          ...reserva,
          ...validada,
          bicis: [...validada.bicis],
        };
      }),
      null,
      2
    );
  }

  importarReservas(texto) {
    const datos = this.#cargador.parseSeguro(texto);
    if (!Array.isArray(datos)) {
      throw new TypeError("El archivo de reservas debe contener un array.");
    }
    return datos.map((item) => this.crearReserva(item));
  }
}
