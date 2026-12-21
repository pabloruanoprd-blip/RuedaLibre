# Rueda Libre — web actualizada

Sitio web estático para **Rueda Libre**, un taller y servicio de alquiler de bicicletas en Getafe. Incluye información del negocio, catálogo de bicicletas, tarifas y formularios de solicitud.

## Páginas

| Página | Archivo | Contenido |
|---|---|---|
| Inicio | `index2.0.html` | Presentación del taller y accesos a servicios, precios y reservas |
| Servicios | `servicios2.0.html` | Servicios del taller y catálogo de bicicletas |
| Precios | `tarifas2.0.html` | Tarifas de alquiler y precios orientativos del taller |
| Reservas | `reservas2.0.html` | Solicitud de cita o alquiler |
| Contacto | `contacto2.0.html` | Dirección, teléfono, correo, mapa y formulario |
| Preguntas frecuentes | `preguntas-frecuentes.html` | Respuestas a preguntas habituales y vídeo subtitulado |

## Funcionalidades

- Diseño adaptable y navegación entre las páginas.
- Catálogo de bicicletas cargado desde `data/bicis.json`, con búsqueda, disponibilidad y selección para la reserva.
- Tarifas del catálogo calculadas y mostradas en euros, con estimación del alquiler al enviar la solicitud (IVA incluido).
- Validación en cliente de los datos, las fechas y la selección de bicicletas para las reservas.
- Estados de validación y resultados anunciados mediante regiones accesibles.

## Abrir el sitio

Sirve la carpeta `web-actualizada` con un servidor local. Por ejemplo, en VS Code:

1. Abre esta carpeta en VS Code.
2. Inicia **Go Live** con la extensión Live Server.
3. Abre `index2.0.html` desde el servidor local.

Es necesario usar un servidor HTTP para que funcionen los módulos JavaScript y la carga del catálogo; abrir el archivo directamente como `file://` puede impedirlo.

## Pruebas

Las pruebas cubren la duración y validación de reservas, el cálculo de precios y la búsqueda del catálogo. Usan el ejecutor integrado de Node.js y no requieren instalar dependencias del proyecto. Con Node.js 22.7 o posterior, ejecuta desde esta carpeta:

```powershell
node --test tests/*.test.js
```

## Estructura

```text
web-actualizada/
├── index2.0.html, servicios2.0.html, tarifas2.0.html, ...
├── app.js                 # Inicio del catálogo y lógica de reservas
├── menu.js                # Script auxiliar de navegación
├── estilos.css            # Estilos de las páginas
├── css/                   # Hoja de estilos usada por la página de inicio
├── data/bicis.json        # Datos del catálogo
├── js/                    # Catálogo, precios, datos y reservas
├── img/                   # Imágenes y logotipo
├── vid/                   # Vídeo y subtítulos
└── tests/                 # Pruebas automatizadas
```

## Tecnologías y límites

HTML, CSS y JavaScript nativo con módulos ES; no se usa un framework ni hay dependencias de ejecución. El sitio no incluye un servidor ni una base de datos: las páginas son estáticas, el formulario de contacto todavía no está conectado a un servicio de envío y las solicitudes de reserva dependen del cliente de correo configurado en el dispositivo.
