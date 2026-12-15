import { CargadorDatos } from "./datos.js";

export class GestorReservas {
  static ESTADOS_VALIDOS = Object.freeze(["pendiente", "confirmada", "cancelada", "finalizada"]);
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

  crearReserva({ id, cliente, bicis, inicio, fin, estado } = {}) {
    if (typeof id !== "string" || !id.trim()) {
      throw new RangeError("La reserva necesita un id no vacío.");
    }
    if (typeof cliente !== "string" || !cliente.trim()) {
      throw new RangeError("El cliente debe ser un texto no vacío.");
    }
    if (!Array.isArray(bicis) || bicis.length === 0 || bicis.some((b) => typeof b !== "string" || !b.trim())) {
      throw new RangeError("La reserva debe incluir al menos un identificador de bicicleta válido.");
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
    if (!GestorReservas.ESTADOS_VALIDOS.includes(estado)) {
      throw new RangeError("Estado no válido: pendiente, confirmada, cancelada o finalizada.");
    }

    return {
      id: id.trim(),
      cliente: cliente.trim(),
      bicis: bicis.map((b) => b.trim()),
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
      reservas.map((r) => {
        if (!r || !Array.isArray(r.bicis)) {
          throw new TypeError("Cada reserva debe incluir un array de bicicletas.");
        }
        const inicioIso = new Date(r.inicio).toISOString();
        const finIso = new Date(r.fin).toISOString();
        return {
          ...r,
          bicis: [...r.bicis],
          inicio: inicioIso,
          fin: finIso,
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
