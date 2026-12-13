# Tasks — Miniatura de imagen en resultados de búsqueda admin

## Ruta de ejecución
Todas las tareas se ejecutan **inline** (cambio de UI pequeño, comprendido, superficie acotada: 2 archivos). Un commit por tarea.

## Tareas

| ID | S# | Descripción | Ruta | Commit | Estado |
|----|----|-------------|------|--------|--------|
| T1 | S1, S2 | Agregar miniatura de imagen (o ícono de categoría como fallback) a cada opción de resultado en `ProductSearch.jsx`. | inline | eb2da92 | completado |
| T2 | S3 | CSS del thumb y layout de fila en `ProductSearch.css`. | inline | eb2da92 | completado |
| T3 | S4 | Verificar build + lint; confirmar que OrderBuilder, ComboBuilder y BudgetBuilder siguen funcionando (sin tocar sus archivos). | inline | — | completado (build y lint OK; los 3 builders importan el mismo `ProductSearch` sin cambios de firma) |

## Criterios de definición de terminado (DoD)
- Cada resultado del dropdown admin muestra miniatura de imagen del producto.
- Productos sin imagen muestran ícono de categoría como fallback.
- Layout del dropdown preservado (ancho = input, scrollable, nombre legible).
- Build y lint pasan.
- Cada tarea con su commit propio en la rama de feature.
