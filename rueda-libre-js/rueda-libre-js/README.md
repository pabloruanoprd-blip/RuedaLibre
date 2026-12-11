# Rueda Libre JS

Proyecto web de Rueda Libre: taller y alquiler de bicicletas en Getafe. Versión de la aplicación: **1.0.0**.

## Estructura

- `index.html`: página principal y punto de entrada.
- `css/estilos.css`: estilos responsive de la página.
- `js/main.js`: inicialización, versión, precio destacado y renderizado del catálogo.
- `js/precios.js`: constantes `TARIFA_BASE` e `IVA`, `redondear`, `precioFinal`, `formatoEuro` y `calcularPresupuesto`.
- `js/descuentos.js`: reglas puras `porDuracion`, `porSocio`, `porTemporada` y `descuentoTotal`.
- `js/catalogo.js`: `ordenar`, `buscar` (sin distinguir acentos) y `paginar`.
- `js/datos.js`: `parseSeguro` y `cargarBicis`.
- `js/reservas.js`: `crearReserva`, `exportarReservas` e `importarReservas`.
- `data/bicis.json`: catálogo de ocho bicicletas.
- `tests/`: comprobaciones automatizadas.
- `docs/`: documentación de rendimiento y modelo de datos.

## Tarifas configuradas (propuesta pendiente de validación)

| Tipo de bicicleta | Tarifa diaria antes de IVA |
|---|---:|
| Urbana | 20,00 € |
| Montaña | 25,00 € |
| Eléctrica | 35,00 € |

| Duración | Descuento aplicado a la base |
|---|---:|
| 1-2 días | 0 % |
| 3-6 días | 5 % |
| 7-365 días | 10 % |

Se añade un suplemento del 10 % de la tarifa diaria por cada día de sábado o domingo. Extras por día: casco 2 €, seguro 3 € y cesta 1,50 €. Se aplica IVA del 21 % al mostrar el precio final al cliente. El cálculo de `calcularPresupuesto` devuelve el importe antes de IVA.

Descuentos adicionales, aplicados en este orden y de forma sucesiva: duración (5 % desde 3 días y 10 % desde 7), socio (10 %) y temporada baja (5 %). La configuración es una propuesta técnica para completar el ejercicio; **no consta en el material recibido quién la ha validado con el cliente**. Persona validadora: pendiente de confirmar.

## Implementaciones importantes

- `js/main.js` se carga como módulo con `defer`, muestra la versión en consola y en el pie de página.
- El precio de una bicicleta se inserta mediante `textContent` y `Intl.NumberFormat` con configuración española.
- El catálogo se carga desde JSON con `fetch`; se valida antes de mostrarse y se crean nodos DOM sin insertar HTML recibido.
- Las funciones de precios, descuentos y catálogo son reutilizables y no modifican los datos de entrada.
- Se validan parámetros y se lanzan errores claros cuando los datos no cumplen las reglas.
- Las reservas se validan y se importan/exportan con JSON y fechas ISO 8601.
- La búsqueda ignora mayúsculas y acentos; la ordenación y paginación devuelven resultados nuevos.

## Ejecución

Se necesita un servidor local porque el navegador no permite cargar `data/bicis.json` mediante `fetch` desde `file://`.

```bash
python -m http.server 8000
```

Abre `http://localhost:8000`.

## Pruebas

Con Node.js instalado:

```bash
npm test
```

Incluye 6 comprobaciones básicas de precios, 8 de presupuestos y 8 de catálogo.

## Validación de cliente y rendimiento

- **Tarifas validadas por el cliente:** pendiente de confirmación; no se ha atribuido una validación inexistente.
- **Medición de red:** pendiente de realizar en DevTools del navegador. Consultar `docs/rendimiento.md` y completar los tamaños, tiempos y número de peticiones reales.
