# Design — Modal detallado de producto

## Resumen
Se extiende `ProductImageLightbox` para recibir opcionalmente el objeto `product` y renderizar un panel de información junto a la imagen, sin alterar la firma pública ni el comportamiento de cierre existente.

## Estructura de componentes

### `ProductImageLightbox.jsx` (modificado)
Props:
- `src` (string, requerido): URL de la imagen.
- `alt` (string, opcional): texto alternativo.
- `isOpen` (boolean, requerido): estado de apertura.
- `onClose` (función, requerido): callback de cierre.
- `product` (object, opcional): si se envía, se renderiza el panel de información. Campos esperados: `name`, `category`, `brand`, `description`, `price`, `badge`, `weight`, `height`, `width`, `depth`.

Layout interno:
- Overlay existente (fondo blur, animación de entrada, z-index modal).
- Contenedor central `.product-lightbox__content` con `display: flex`.
  - Lado izquierdo (desktop): `.product-lightbox__image` con la imagen protagonista (`object-fit: contain`, `max-height: 88vh`).
  - Lado derecho (desktop): `.product-lightbox__info` con datos del producto.
  - Móvil (<= 768px): `flex-direction: column`, imagen arriba, info debajo; imagen con ancho completo.
- Cruz de cierre en esquina superior derecha (sin cambios).
- Cierre con Escape y clic fuera del overlay (sin cambios).

### `ProductCard.jsx` (modificado)
- Pasa el objeto `product` completo a `<ProductImageLightbox product={product} ...>` además de `src`, `alt`, `isOpen`, `onClose`.
- No se toca la lógica de carrito, WhatsApp, badge ni precios de la tarjeta.

## CSS (`ProductImageLightbox.css`)
Se agregan reglas para el panel de información sin tocar las existentes del overlay, imagen y cruz:
- `.product-lightbox__content`: contenedor flex, centrado, gap.
- `.product-lightbox__image`: mantiene `max-width: min(92vw, 1100px)`, `max-height: 88vh`, `object-fit: contain`.
- `.product-lightbox__info`: panel con datos del producto (nombre, categoría, marca, descripción, precio, badge, specs), tipografía del sistema, colores de texto existentes.
- `.product-lightbox__info__title`, `__price`, `__description`, `__specs`, `__badge`: estilos de texto.
- Media query `@media (max-width: 768px)`: `.product-lightbox__content` en columna; imagen `max-width: 100%`; info apilada.

## Reutilización
- Se conserva todo el overlay, animaciones, `z-index` y cierre del lightbox actual.
- Se reutilizan las variables CSS ya definidas en `src/styles/variables.css` (`--z-modal`, `--spacing-*`, `--radius-*`, `--color-*`).
- No se añaden nuevas dependencias.

## Riesgos y mitigaciones
- Riesgo: la imagen deja de ser protagonista si el panel es muy ancho. Mitigación: en desktop la imagen ocupa al menos el 50% y el panel tiene `max-width` acotado.
- Riesgo: romper usos legacy del lightbox. Mitigación: `product` es opcional; si no se envía, se renderiza solo la imagen como hoy.
