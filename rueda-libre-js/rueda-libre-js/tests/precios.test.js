import { TARIFA_BASE, IVA, redondear, precioFinal, formatoEuro, calcularPresupuesto } from "../js/precios.js";

let correctas = 0;

function check(descripcion, condicion) { if (!condicion) throw new Error(`FALLO: ${descripcion}`); correctas++; console.log(`✓ ${descripcion}`); }
function debeLanzar(fn, mensaje) { try { fn(); } catch (error) { return error instanceof RangeError && error.message.includes(mensaje); }
 return false; }
 
check("La tarifa base es 20 €", TARIFA_BASE === 20);
check("El IVA general configurado es 21 %", IVA === 0.21);
check("redondear trabaja con dos decimales", redondear(2.345) === 2.35);
check("precioFinal añade el IVA", precioFinal(20) === 24.2);
check("formatoEuro utiliza el formato español", formatoEuro(24.2).includes("24,20") && formatoEuro(24.2).includes("€"));
check("precioFinal rechaza importes negativos", debeLanzar(() => precioFinal(-1), "mayor o igual que cero"));

// Ocho comprobaciones de tramos, fin de semana y validaciones.

check("Tramo inicial: un día urbano", calcularPresupuesto({ dias: 1, tipo: "urbana" }) === 20);
check("Tramo inicial: dos días urbanos", calcularPresupuesto({ dias: 2, tipo: "urbana" }) === 40);
check("Tramo medio: tres días aplica 5 %", calcularPresupuesto({ dias: 3, tipo: "urbana" }) === 57);
check("Tramo largo: siete días aplica 10 %", calcularPresupuesto({ dias: 7, tipo: "urbana" }) === 126);
check("Un sábado suma el 10 % de suplemento", calcularPresupuesto({ dias: 1, tipo: "urbana", inicio: "2026-12-12" }) === 22);
check("Rechaza días fuera del rango", debeLanzar(() => calcularPresupuesto({ dias: 0, tipo: "urbana" }), "entre 1 y 365"));
check("Rechaza tipos de bicicleta desconocidos", debeLanzar(() => calcularPresupuesto({ dias: 1, tipo: "patinete" }), "Tipo no válido"));
check("Rechaza extras no contemplados", debeLanzar(() => calcularPresupuesto({ dias: 1, tipo: "urbana", extras: ["motor"] }), "Extra no válido"));
console.log(`\n${correctas} comprobaciones superadas.`);
