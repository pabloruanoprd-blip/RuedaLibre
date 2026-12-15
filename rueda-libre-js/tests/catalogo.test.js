// CATALOGO.TEST.JS corregido
import { Catalogo } from "../js/catalogo.js";
import { CargadorDatos } from "../js/datos.js";
import fs from "node:fs";

const cargador = new CargadorDatos();
const datosCrudos = fs.readFileSync(new URL("../data/bicis.json", import.meta.url), "utf8");
const bicisArray = cargador.cargarBicis(datosCrudos);
const catalogo = new Catalogo(bicisArray);

let correctas = 0;
function check(descripcion, condicion) { 
  if (!condicion) throw new Error(`FALLO: ${descripcion}`); 
  correctas++; 
  console.log(`✓ ${descripcion}`); 
}

check("Ordena precios de menor a mayor", catalogo.ordenar("precio", "asc")[0].precioDia === 18);
check("Ordena precios de mayor a menor", catalogo.ordenar("precio", "desc")[0].precioDia === 35);
check("Ordenar no modifica el array original", catalogo.todas[0].id === "B001");
check("Busca ignorando mayúsculas", catalogo.buscar("CIUDAD").length === 1);
check("Busca palabras sin exigir acentos", catalogo.buscar("montana").length === 3);
check("Busca por tipo con acento omitido", catalogo.buscar("electrica").length === 2);

const pagina = catalogo.paginar(2, 3);
check("Paginar devuelve los elementos de la página solicitada", pagina.elementos.length === 3 && pagina.elementos[0].id === "B004");
check("Paginar calcula el total de páginas", pagina.totalPaginas === 3 && pagina.total === 8);

console.log(`\n${correctas} comprobaciones superadas.`);