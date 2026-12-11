import { precioFinal, formatoEuro, TARIFA_BASE } from "./precios.js";
import { cargarBicis } from "./datos.js";
import { ordenar } from "./catalogo.js";
const VERSION = "1.0.0";
console.info(`Rueda Libre · versión ${VERSION}`);
document.querySelector("#version-app").textContent = VERSION;
document.querySelector("#anio").textContent = new Date().getFullYear();
document.querySelector("#precio-bici").textContent = formatoEuro(precioFinal(TARIFA_BASE));
async function iniciarCatalogo() {
  const estado = document.querySelector("#estado-catalogo");
  const lista = document.querySelector("#lista-bicis");
  try {
    const respuesta = await fetch("data/bicis.json");
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
    const texto = await respuesta.text();
    const bicis = ordenar(cargarBicis(texto), "precio", "asc");
    lista.replaceChildren(...bicis.map(bici => {
      const articulo = document.createElement("article"); articulo.className = "bici";
      const titulo = document.createElement("h3"); titulo.textContent = bici.nombre;
      const tipo = document.createElement("p"); tipo.textContent = `Tipo: ${bici.tipo}`;
      const precio = document.createElement("p"); precio.textContent = `${formatoEuro(precioFinal(bici.precioDia))} / día (IVA incluido)`;
      const disponibilidad = document.createElement("p"); disponibilidad.className = bici.disponible ? "disponible" : "no-disponible"; disponibilidad.textContent = bici.disponible ? "Disponible" : "No disponible";
      articulo.append(titulo, tipo, precio, disponibilidad); return articulo;
    }));
    estado.textContent = `${bicis.length} bicicletas en el catálogo.`;
  } catch (error) { estado.textContent = `No se pudo cargar el catálogo: ${error.message}`; console.error(error); }
}
iniciarCatalogo();
