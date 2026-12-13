# Propuesta — Miniatura de imagen en resultados de búsqueda admin

## Objetivo
Mostrar la imagen en miniatura de cada producto en la lista de resultados del buscador de productos del panel admin (`ProductSearch`), para que el administrador identifique visualmente el producto mientras escribe y selecciona en tiempo real.

## Contexto actual
- `src/components/admin/ProductSearch.jsx`: buscador usado por Presupuestos, Combos y Pedidos. Filtra `ALL_PRODUCTS` por nombre/categoría/marca y renderiza cada resultado con nombre y meta (categoría · marca), **sin imagen**.
- `src/components/admin/ProductSearch.css`: estilos del buscador; cada opción es un bloque vertical con nombre y meta.
- El objeto `product` ya incluye `image` (asset de imagen del producto).

## Alcance (dentro)
- Agregar miniatura de imagen a cada opción de resultado en `ProductSearch`.
- Si el producto tiene imagen, mostrarla; si no, mostrar un placeholder con el ícono de categoría (reutilizando la lógica de `ProductCard`).
- Layout de fila: miniatura a la izquierda, nombre y meta a la derecha.
- Reutilizar variables CSS existentes (`--color-bg-card`, `--radius-*`, `--spacing-*`).

## Fuera de alcance (fuera)
- Cambios al filtrado, búsqueda o lógica de selección (`onSelect`).
- Cambios a `OrderBuilder`, `ComboBuilder`, `BudgetBuilder` más allá de consumir `ProductSearch`.
- Cambios al catálogo público (`ProductCatalog`, `ProductsPage`).

## Métricas de éxito
- Cada resultado en la lista muestra una miniatura de la imagen del producto.
- La miniatura ayuda a identificar el producto sin romper el flujo de búsqueda/selección.
- Build y lint pasan; los tres builders (Presupuestos, Combos, Pedidos) siguen funcionando.
