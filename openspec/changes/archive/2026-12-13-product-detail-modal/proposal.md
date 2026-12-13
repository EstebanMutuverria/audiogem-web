# Propuesta — Modal detallado de producto

## Objetivo
Modificar el modal de imagen existente (`ProductImageLightbox`) para que, además de la foto a pantalla completa, muestre la descripción y los datos clave de cada producto, manteniendo la imagen como elemento protagonista.

## Contexto actual
- `src/components/ui/ProductImageLightbox.jsx` + `.css`: modal a pantalla completa que solo recibe `{src, alt, isOpen, onClose}` y muestra la imagen.
- `src/components/ui/ProductCard.jsx`: tarjeta de producto que abre el lightbox. Recibe el objeto `product` completo (`name`, `category`, `brand`, `image`, `description`, `price`, `base_price`, `weight`, `height`, `width`, `depth`, `badge`), pero solo pasa `src` y `alt` al modal.
- `src/pages/Products/views/ProductCatalog/ProductCatalog.jsx`: renderiza `ProductCard` por cada producto del catálogo.
- `src/pages/Products/ProductsPage.jsx`: página `/productos` con filtros, búsqueda y paginación.

## Alcance (dentro)
- Extender `ProductImageLightbox` para aceptar el objeto `product` opcional y renderizar un panel de información junto a la imagen.
- Mantener la firma actual (`src`, `alt`, `isOpen`, `onClose`) para no romper usos existentes.
- Panel de información: nombre, categoría, marca, descripción, precio, badge, y specs (peso / dimensiones) cuando apliquen.
- Layout responsive: imagen a la izquierda + info a la derecha en desktop; imagen arriba + info abajo en móvil. La imagen sigue siendo el elemento más grande.
- Reusar overlay, cierre (cruz / Escape / clic fuera), animaciones y `z-index` del lightbox actual.

## Fuera de alcance (fuera)
- Cambios al catálogo, paginación, filtros o búsqueda de `ProductsPage`.
- Cambios al carrito, checkout o WhatsApp.
- Cambios de rutas o navegación.
- Crear una página de detalle independiente; todo queda dentro del modal.

## Métricas de éxito
- Al abrir el modal desde una tarjeta, se ve la foto grande + descripción + datos del producto.
- La imagen sigue ocupando el lugar visual principal.
- Se cierra con cruz, Escape y clic fuera.
- En móvil el panel se apila debajo de la imagen sin horizontales.
- El catálogo y el carrito siguen funcionando exactamente como hoy.
