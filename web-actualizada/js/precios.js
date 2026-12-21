
import { CalculadoraDescuentos } from "./descuentos.js";

export class CalculadoraPrecios {
  static TARIFA_BASE = 20;
  static IVA = 0.21;
  static #TARIFAS_TIPO = Object.freeze({
    urbana: CalculadoraPrecios.TARIFA_BASE,
    montana: 25,
    montaña: 25,
    electrica: 35,
    eléctrica: 35,
  });
  static #SUPLEMENTOS_EXTRA = Object.freeze({
    casco: 2,
    seguro: 3,
    cesta: 1.5,
  });

  #descuentos;

  constructor(descuentos = new CalculadoraDescuentos()) {
    this.#descuentos = descuentos;
  }

  redondear(numero) {
    if (!Number.isFinite(numero)) {
      throw new RangeError("El valor que se quiere redondear debe ser un número finito.");
    }
    return Math.round((numero + Number.EPSILON) * 100) / 100;
  }

  precioFinal(precio, iva = CalculadoraPrecios.IVA) {
    if (!Number.isFinite(precio) || precio < 0) {
      throw new RangeError("El precio debe ser un número mayor o igual que cero.");
    }
    if (!Number.isFinite(iva) || iva < 0) {
      throw new RangeError("El IVA debe ser un número mayor o igual que cero.");
    }
    return this.redondear(precio * (1 + iva));
  }

  calcularPrecioAlquiler({ bicis, dias } = {}) {
    if (!Array.isArray(bicis) || bicis.length === 0) {
      throw new RangeError("El alquiler debe incluir al menos una bicicleta.");
    }
    if (!Number.isInteger(dias) || dias < 1 || dias > 365) {
      throw new RangeError("Los días de alquiler deben ser un entero entre 1 y 365.");
    }

    const precioDiario = bicis.reduce((total, bici) => {
      if (!bici || !Number.isFinite(bici.precioDia) || bici.precioDia < 0) {
        throw new RangeError("Cada bicicleta debe tener una tarifa diaria válida.");
      }
      return total + bici.precioDia;
    }, 0);

    return this.precioFinal(precioDiario * dias);
  }

  formatoEuro(cantidad) {
    if (!Number.isFinite(cantidad)) {
      throw new RangeError("La cantidad debe ser un número finito.");
    }
    return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(cantidad);
  }

  #contarDiasFinDeSemana(inicio, dias) {
    if (inicio === undefined || inicio === null) return 0;
    if (typeof inicio !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(inicio)) {
      throw new RangeError("La fecha de inicio no es válida; utiliza YYYY-MM-DD.");
    }
    const fecha = new Date(`${inicio}T12:00:00Z`);
    const [anio, mes, diaMes] = inicio.split("-").map(Number);
    if (
      Number.isNaN(fecha.getTime()) ||
      fecha.getUTCFullYear() !== anio ||
      fecha.getUTCMonth() + 1 !== mes ||
      fecha.getUTCDate() !== diaMes
    ) {
      throw new RangeError("La fecha de inicio no es válida; utiliza YYYY-MM-DD.");
    }

    let total = 0;
    for (let i = 0; i < dias; i++) {
      const dia = new Date(fecha);
      dia.setUTCDate(fecha.getUTCDate() + i);
      const diaSemana = dia.getUTCDay();
      if (diaSemana === 0 || diaSemana === 6) total++;
    }
    return total;
  }

  calcularPresupuesto({ dias, tipo, extras = [], inicio, socio = false, temporada = "alta" } = {}) {
    if (!Number.isInteger(dias) || dias < 1 || dias > 365) {
      throw new RangeError("Los días deben ser un entero entre 1 y 365.");
    }
    if (typeof tipo !== "string" || !Object.hasOwn(CalculadoraPrecios.#TARIFAS_TIPO, tipo.toLocaleLowerCase("es"))) {
      throw new RangeError("Tipo no válido. Usa urbana, montaña o eléctrica.");
    }
    if (!Array.isArray(extras)) {
      throw new RangeError("Los extras deben proporcionarse en un array.");
    }
    if (typeof socio !== "boolean") {
      throw new RangeError("El indicador de socio debe ser true o false.");
    }
    if (!["alta", "baja"].includes(temporada)) {
      throw new RangeError("La temporada debe ser alta o baja.");
    }

    const clave = tipo.toLocaleLowerCase("es");
    const tarifa = CalculadoraPrecios.#TARIFAS_TIPO[clave];
    const base = tarifa * dias;

    let costeExtras = 0;
    for (const extra of extras) {
      if (typeof extra !== "string" || !Object.hasOwn(CalculadoraPrecios.#SUPLEMENTOS_EXTRA, extra.toLocaleLowerCase("es"))) {
        throw new RangeError(`Extra no válido: ${String(extra)}. Usa casco, seguro o cesta.`);
      }
      costeExtras += CalculadoraPrecios.#SUPLEMENTOS_EXTRA[extra.toLocaleLowerCase("es")];
    }

    const diasFinDeSemana = this.#contarDiasFinDeSemana(inicio, dias);
    const suplementoFinDeSemana = tarifa * diasFinDeSemana * 0.1;
    const subtotal = base + suplementoFinDeSemana + costeExtras * dias;
    const totalConDescuentos = this.#descuentos.descuentoTotal(subtotal, { dias, socio, temporada });

    return this.redondear(totalConDescuentos);
  }
}