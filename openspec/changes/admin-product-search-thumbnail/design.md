# Design — Miniatura de imagen en resultados de búsqueda admin

## Resumen
Se agrega una miniatura de imagen a cada opción de resultado en `ProductSearch`, a la izquierda del nombre y la meta, sin alterar la firma pública ni el comportamiento de selección.

## `ProductSearch.jsx` (modificado)
- Importa `CATEGORY_NAMES` y define un mapa de íconos de categoría (misma lógica que `ProductCard`: `CATEGORY_ICONS[category] ?? FALLBACK`).
- Cada `.product-search__option` pasa de `flex-direction: column` a layout de fila:
  - `.product-search__option-thumb`: contenedor de la miniatura (ancho/alto fijos, `object-fit: cover`, `border-radius`).
  - Si `product.image` existe: `` con `src={product.image}` y `alt={product.name}`.
  - Si no: `<span>` con el ícono de categoría.
  - `.product-search__option-detail`: contenedor a la derecha con `.product-search__option-name` y `.product-search__option-meta` (sin cambios de contenido).

## `ProductSearch.css` (modificado)
- `.product-search__option`: `flex-direction: row`, `align-items: center`, `gap: var(--spacing-3)`, padding ajustado.
- `.product-search__option-thumb`: `width: 48px`, `height: 48px`, `flex-shrink: 0`, `border-radius: var(--radius-md)`, `background: var(--color-bg)`, `overflow: hidden`, `display: flex`, `align-items: center`, `justify-content: center`.
- `img` dentro del thumb: `width: 100%`, `height: 100%`, `object-fit: cover`.
- Fallback (ícono): `font-size: var(--text-lg)`, `color: var(--color-text-muted)`.
- `.product-search__option-name`: `overflow-wrap: anywhere`, sin cambios de tamaño.
- `.product-search__option-meta`: sin cambios.

## Reutilización
- No se añaden dependencias.
- Se reutilizan `CATEGORY_NAMES` y variables CSS existentes.
- La lógica de ícono de categoría es equivalente a la de `ProductCard`.

## Riesgos y mitigaciones
- Riesgo: imágenes muy grandes distorsionan el dropdown. Mitigación: `object-fit: cover` y tamaño fijo del thumb.
- Riesgo: productos sin imagen dejan hueco vacío. Mitigación: fallback con ícono de categoría.
