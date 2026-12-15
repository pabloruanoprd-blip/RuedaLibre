export class CalculadoraDescuentos {
  porDuracion(dias) {
    return dias >= 7 ? 0.1 : dias >= 3 ? 0.05 : 0;
  }

  porSocio(esSocio = false) {
    return esSocio === true ? 0.1 : 0;
  }

  porTemporada(temporada = "alta") {
    return temporada === "baja" ? 0.05 : 0;
  }

  descuentoTotal(precio, { dias, socio = false, temporada = "alta" } = {}) {
    if (!Number.isFinite(precio) || precio < 0) {
      throw new RangeError("El precio debe ser un número mayor o igual que cero.");
    }
    let resultado = precio;
    for (const descuento of [
      this.porDuracion(dias),
      this.porSocio(socio),
      this.porTemporada(temporada),
    ]) {
      resultado *= 1 - descuento;
    }
    return resultado;
  }
}
