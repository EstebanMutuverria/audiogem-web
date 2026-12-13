# Spec — Miniatura de imagen en resultados de búsqueda admin

## Requisitos

**S1.** Cada resultado de producto en el dropdown de `ProductSearch` debe mostrar la imagen en miniatura del producto, junto al nombre y la meta (categoría · marca).
- Aceptación: al buscar en el buscador admin, cada opción trae una miniatura a la izquierda.
- Check: render de `` o placeholder por cada producto en `.product-search__option`.

**S2.** Si el producto no tiene imagen, se muestra un placeholder con el ícono de categoría (reutilizando `CATEGORY_ICONS` / `FALLBACK_CATEGORY_ICON` de `ProductCard` o lógica equivalente).
- Aceptación: productos sin imagen no rompen el layout y muestran un ícono identificativo.
- Check: render de fallback sin imagen.

**S3.** La miniatura no debe romper el layout del buscador: la lista sigue siendo scrollable, el ancho del dropdown es el mismo que el input, y el nombre sigue siendo legible.
- Aceptación: dropdown mantiene `max-width: 100%` y `max-height: 260px`; miniatura con tamaño acotado (aprox 40-48px).
- Check: inspección visual del dropdown.

**S4.** La firma y comportamiento de `ProductSearch` (`id`, `label`, `placeholder`, `onSelect`) no cambian; los tres builders (Presupuestos, Combos, Pedidos) siguen funcionando igual.
- Aceptación: `onSelect(product)` sigue recibiendo el producto completo.
- Check: build + lint; los imports de `ProductSearch` en los 3 builders sin cambios.

## Alcance
- Archivos modificados: `src/components/admin/ProductSearch.jsx`, `src/components/admin/ProductSearch.css`.
