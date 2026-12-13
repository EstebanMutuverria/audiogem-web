/**
 * ProductThumb.jsx
 * Miniatura de producto para las filas del panel admin (presupuestos,
 * combos y pedidos). Muestra la foto del catálogo o un placeholder con
 * ícono cuando el item es manual o el producto no tiene imagen.
 */

import { FiPackage } from 'react-icons/fi';
import './ProductThumb.css';

/**
 * @param {Object} props
 * @param {string|null} [props.image] - URL de la foto del producto.
 * @param {string} props.name - Nombre del producto (texto alternativo).
 */
const ProductThumb = ({ image, name }) => (
    <span className="product-thumb">
        {image ? (
            <img
                className="product-thumb__img"
                src={image}
                alt={name}
                loading="lazy"
                width={48}
                height={48}
            />
        ) : (
            <FiPackage className="product-thumb__icon" aria-hidden="true" />
        )}
    </span>
);

export default ProductThumb;
