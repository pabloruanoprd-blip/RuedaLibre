# Medición de rendimiento

## Pendiente de medir en el navegador

No se han inventado cifras: los valores siguientes deben anotarse después de abrir la aplicación mediante un servidor local y recargar con la pestaña **Red / Network** abierta y la caché desactivada.

| Recurso | Peticiones | Tamaño transferido | Tiempo |
|---|---:|---:|---:|
| `index.html` | Pendiente | Pendiente | Pendiente |
| `css/estilos.css` | Pendiente | Pendiente | Pendiente |
| `js/main.js` y módulos importados | Pendiente | Pendiente | Pendiente |
| `data/bicis.json` | Pendiente | Pendiente | Pendiente |
| **Total** | **Pendiente** | **Pendiente** | **Pendiente** |

**Petición más lenta:** pendiente de comprobar en la columna *Time / Tiempo* de DevTools.
Hay 9 peticiones.
Precio.js,datos.js y catalogo.js tardan 5ms,las que más.
index.js solo 2ms.
Todas pesan lo mismo 242B
Hay una peticion ws, que queda pendiante

## Cómo completar la medición

1. Inicia un servidor local, por ejemplo `python -m http.server 8000` desde la carpeta del proyecto.
2. Abre `http://localhost:8000` y pulsa F12.
3. Entra en **Red / Network**, activa *Disable cache* y recarga la página.
4. Anota el número de solicitudes, el tamaño transferido y el tiempo de cada recurso. Incluye también los módulos JavaScript solicitados por el navegador.
5. Copia el total y señala el recurso con mayor tiempo.
