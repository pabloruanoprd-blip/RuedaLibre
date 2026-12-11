import { ordenar, buscar, paginar } from "../js/catalogo.js";
import { cargarBicis } from "../js/datos.js";
import fs from "node:fs";
const bicis = cargarBicis(fs.readFileSync(new URL("../data/bicis.json", import.meta.url), "utf8"));
let correctas = 0;
function check(descripcion, condicion) { if (!condicion) throw new Error(`FALLO: ${descripcion}`); correctas++; console.log(`✓ ${descripcion}`); }

// Ocho comprobaciones de catálogo: ordenar, buscar y paginar.

check("Ordena precios de menor a mayor", ordenar(bicis, "precio", "asc")[0].precioDia === 18);
check("Ordena precios de mayor a menor", ordenar(bicis, "precio", "desc")[0].precioDia === 35);
check("Ordenar no modifica el array original", bicis[0].id === "B001");
check("Busca ignorando mayúsculas", buscar(bicis, "CIUDAD").length === 1);
check("Busca palabras sin exigir acentos", buscar(bicis, "montana").length === 3);
check("Busca por tipo con acento omitido", buscar(bicis, "electrica").length === 2);
const pagina = paginar(bicis, 2, 3);
check("Paginar devuelve los elementos de la página solicitada", pagina.elementos.length === 3 && pagina.elementos[0].id === "B004");
check("Paginar calcula el total de páginas", pagina.totalPaginas === 3 && pagina.total === 8);
console.log(`\n${correctas} comprobaciones superadas.`);
