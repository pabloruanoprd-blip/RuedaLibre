# Modelo de datos

## Bicicleta (`data/bicis.json`)

Cada elemento del array representa una bicicleta:

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | string | Identificador único. |
| `nombre` | string | Nombre comercial. |
| `tipo` | string | `urbana`, `montaña` o `eléctrica`. |
| `precioDia` | number | Precio diario antes de IVA, en euros. |
| `disponible` | boolean | Indica si se puede reservar. |

Ejemplo:

```json
{"id":"B001","nombre":"Ciudad Verde","tipo":"urbana","precioDia":20,"disponible":true}
```

El archivo contiene ocho bicicletas. `cargarBicis(texto)` analiza el JSON con `parseSeguro`, valida la estructura y los identificadores, y devuelve copias de los objetos.

## Reserva

La reserva tiene los campos `id`, `cliente`, `bicis`, `inicio`, `fin` y `estado`:

```json
{
  "id": "R001",
  "cliente": "Maria Garcia",
  "bicis": ["B001", "B003"],
  "inicio": "2026-12-12T00:00:00.000Z",
  "fin": "2026-12-14T00:00:00.000Z",
  "estado": "confirmada"
}
```

- `id` y `cliente`: textos no vacíos.
- `bicis`: array no vacío de identificadores.
- `inicio` y `fin`: fechas ISO 8601 (`YYYY-MM-DD` al crear o fecha-hora UTC al exportar); el fin no puede ser anterior al inicio.
- `estado`: `pendiente`, `confirmada`, `cancelada` o `finalizada`.

`crearReserva` valida y devuelve un objeto nuevo, copiando el array `bicis`. `exportarReservas` genera JSON con fechas ISO e `importarReservas` analiza y vuelve a validar cada reserva.

## Presupuesto

`calcularPresupuesto({ dias, tipo, extras = [] })` devuelve un subtotal en euros antes de IVA. El descuento por duración se aplica mediante `descuentoTotal` (5 % desde 3 días y 10 % desde 7), sin duplicarlo. Admite también `inicio` (para contar sábados y domingos), `socio` y `temporada` como opciones adicionales. Las tarifas, tramos y descuentos están descritos en el README.
