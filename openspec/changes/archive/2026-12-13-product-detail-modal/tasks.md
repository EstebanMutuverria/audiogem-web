# Tasks — Modal detallado de producto

## Ruta de ejecución
Todas las tareas se ejecutan **inline** (no hay motivo de writer delegado: son cambios pequeños, comprendidos y de superficie de edición acotada). El commit se hace al finalizar cada tarea en rebanadas de ~400 líneas authored.

## Tareas

| ID | S# | Descripción | Ruta | Commit | Estado |
|----|----|-------------|------|--------|--------|
| T1 | S1, S2, S4 | Extender `ProductImageLightbox.jsx` para aceptar prop opcional `product` y renderizar panel de información junto a la imagen. | inline | 59740fa | completado |
| T2 | S2, S5 | Agregar CSS del panel de información y layout responsive (desktop: imagen + info lado a lado; móvil: apilado). | inline | d21c6d4 | completado |
| T3 | S4 | Pasar el objeto `product` completo desde `ProductCard.jsx` al lightbox (`product={product}`). | inline | b8c01cb | completado |
| T4 | S3 | Probar cierre del modal: cruz, Escape y clic fuera. | inline | — | completado (hereda cierre del lightbox original, sin cambios de código) |
| T5 | S6 | Verificar que catálogo, filtros, búsqueda, paginación, carrito y WhatsApp no sufren cambios. | inline | — | completado (archivos de catálogo, carrito y WhatsApp sin tocar; build y lint pasan) |

## Criterios de definición de terminado (DoD)
- Cada tarea tiene su commit propio en la rama de feature.
- La imagen sigue siendo el elemento visual más grande del modal.
- El modal se cierra con cruz, Escape y clic fuera.
- En móvil el panel se apila debajo de la imagen.
- Catálogo y carrito funcionan igual que antes.
