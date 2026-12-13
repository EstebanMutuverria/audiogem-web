# Spec — Modal detallado de producto

## Requisitos

**S1.** El modal de detalle del producto debe recibirse el objeto `product` completo y mostrar, además de la imagen, los campos: nombre, categoría, marca, descripción, precio, badge (si aplica) y specs (peso / dimensiones cuando existan).
- Aceptación: al abrir desde una tarjeta, todos los campos del producto están visibles en el modal.
- Check: render del panel de información con datos del `product`.

**S2.** La imagen del producto debe seguir siendo el elemento visual más grande del modal (protagonista).
- Aceptación: en desktop, la imagen ocupa al menos el 50% del ancho del modal; en móvil ocupa el ancho completo.
- Check: inspección visual del layout; la imagen no se reduce a miniatura.

**S3.** El modal debe conservar el comportamiento actual de cierre: cruz superior derecha, tecla Escape y clic fuera del contenido.
- Aceptación: todas las tres formas de cierre funcionan y devuelven al catálogo.
- Check: pruebas manuales de cada mecanismo de cierre.

**S4.** La firma pública actual de `ProductImageLightbox` (`src`, `alt`, `isOpen`, `onClose`) debe seguir funcionando sin cambios para usos existentes.
- Aceptación: ningún otro componente que use el lightbox se rompe.
- Check: prueba de render del lightbox solo con imagen (modo legacy).

**S5.** En dispositivos móviles, el panel de información debe apilarse debajo de la imagen sin desbordamiento horizontal.
- Aceptación: en pantallas <= 768px, la imagen está arriba y la info abajo; no hay scroll horizontal inesperado.
- Check: inspección en viewport móvil.

**S6.** El catálogo de productos y el carrito de compras no sufren cambios funcionales ni visuales fuera de la apertura del modal.
- Aceptación: listado, filtros, búsqueda, paginación, agregar al carrito y WhatsApp funcionan igual que antes.
- Check: prueba de catálogo y carrito antes y después del cambio.

## Alcance
- Archivos modificados: `src/components/ui/ProductImageLightbox.jsx`, `src/components/ui/ProductImageLightbox.css`, `src/components/ui/ProductCard.jsx`.
- Archivos creados: ninguno obligatorio (posible componente de panel si se desea separar).
