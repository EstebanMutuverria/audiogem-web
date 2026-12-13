/**
 * ProductCard.jsx
 * Tarjeta reutilizable para mostrar un producto.
 * Usada en FeaturedProducts (home) y ProductCatalog (página productos).
 */

import { useState } from 'react';
import { FiEye, FiEyeOff, FiMaximize2 } from 'react-icons/fi';
import './ProductCard.css';
import StarBorder from '../animations/StarBorder';
import ProductImageLightbox from './ProductImageLightbox';
import { useAdmin } from '../../context/AdminContext';
import { useCart } from '../../context/CartContext';

import BADGE_NAMES from '../../constants/badge_names.js';
import CATEGORY_NAMES from '../../constants/category_names.js';
import { buildWhatsAppProductUrl } from '../../utils/whatsapp';

const CATEGORY_ICONS = {
    [CATEGORY_NAMES.ESTEREOS]: '🎵',
    [CATEGORY_NAMES.PARLANTES]: '🔊',
    [CATEGORY_NAMES.SUBWOOFERS]: '💥',
    [CATEGORY_NAMES.POTENCIAS]: '⚡',
    [CATEGORY_NAMES.ACCESORIOS]: '🔧',
    [CATEGORY_NAMES.CAJONES]: '📦',
};

const FALLBACK_CATEGORY_ICON = CATEGORY_ICONS[CATEGORY_NAMES.ESTEREOS];

/**
 * @param {Object} props
 * @param {Object} props.product - Objeto de producto de productsData.js
 */
const ProductCard = ({ product }) => {
    const { name, category, brand, image, description, badge, price, base_price, weight, height, width, depth } = product;
    const icon = CATEGORY_ICONS[category] ?? FALLBACK_CATEGORY_ICON;
    const [isBasePriceVisible, setIsBasePriceVisible] = useState(false);
    const [isImageOpen, setIsImageOpen] = useState(false);
    const { isAdmin } = useAdmin();
    const { addToCart } = useCart();

    const isNotCajones = category !== CATEGORY_NAMES.CAJONES;

    const specs = [];
    if (weight != null) specs.push({ icon: '⚖️', label: `${weight} kg` });
    if (height != null && width != null && depth != null) {
        specs.push({ icon: '📏', label: `Alto: ${height} × Ancho: ${width} × Profundo: ${depth} cm` });
    }

    const isOutOfStock = badge === BADGE_NAMES.OUT_OF_STOCK;

    const whatsappUrl = buildWhatsAppProductUrl(product);

    return (
        <article className="product-card">
            {badge && (
                <span className={`product-card__badge${badge === BADGE_NAMES.OUT_OF_STOCK ? ' out-of-stock' : badge === BADGE_NAMES.NEW ? ' new' : ''}`}>
                    {badge}
                </span>
            )}

            {/* Imagen / Placeholder */}
            {
                isNotCajones &&
                <div className="product-card__image">
                    {image ? (
                        <>
                            <img src={image} alt={name} loading="lazy" width={800} height={600} />
                            <button
                                type="button"
                                className="product-card__zoom-btn"
                                onClick={() => setIsImageOpen(true)}
                                aria-label={`Ampliar imagen de ${name}`}
                                title="Ver imagen en grande"
                            >
                                <FiMaximize2 aria-hidden="true" />
                            </button>
                        </>
                    ) : (
                        <span className="product-card__image-placeholder" aria-hidden="true">
                            {icon}
                        </span>
                    )}
                </div>
            }

            {/* Contenido */}
            <div className="product-card__body">
                <span className="product-card__category">{category}</span>
                <h3 className="product-card__name">{name}</h3>
                <div className="product-card__prices">
                    <div className="product-card__price-row">
                        <span className="product-card__price">{price}</span>
                        {isAdmin && base_price && (
                            <button
                                type="button"
                                className={`product-card__base-price-toggle${isBasePriceVisible ? ' is-visible' : ''}`}
                                onClick={() => setIsBasePriceVisible(prev => !prev)}
                                aria-expanded={isBasePriceVisible}
                                aria-label={isBasePriceVisible ? `Ocultar precio base: ${base_price}` : 'Mostrar precio base'}
                                title={isBasePriceVisible ? 'Ocultar precio base (costo)' : 'Mostrar precio base (costo)'}
                            >
                                {isBasePriceVisible ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
                                {isBasePriceVisible && <span>Costo: {base_price}</span>}
                            </button>
                        )}
                    </div>
                </div>
                <p className="product-card__description">{description}</p>
                {specs.length > 0 && (
                    <div className="product-card__specs">
                        {specs.map((spec) => (
                            <span key={spec.label} className="product-card__spec">
                                <span aria-hidden="true">{spec.icon}</span>
                                {spec.label}
                            </span>
                        ))}
                    </div>
                )}
                <div className="product-card__footer">
                    <div className="product-card__footer-meta">
                        <span className="product-card__brand">{brand || 'AudioGem'}</span>
                    </div>
                    {
                        isNotCajones &&
                        <div className="product-card__actions">
                            <StarBorder
                                as="a"
                                href={whatsappUrl}
                                className="product-card__action"
                                color="#4895ef"
                                speed="3s"
                                thickness={1}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Consultar por ${name} vía WhatsApp`}
                            >
                                <span className="product-card__action-inner">Consultar</span>
                            </StarBorder>

                            <button
                                type="button"
                                className="product-card__add-btn"
                                onClick={() => addToCart(product)}
                                disabled={isOutOfStock}
                                aria-label={isOutOfStock ? 'Producto sin stock' : `Agregar ${name} al carrito`}
                            >
                                {isOutOfStock ? 'Sin Stock' : 'Agregar 🛒'}
                            </button>
                        </div>
                    }
                </div>
            </div>

            {/* Vista ampliada del producto (imagen protagonista + información detallada) */}
            <ProductImageLightbox
                src={image}
                alt={name}
                product={product}
                isOpen={isImageOpen}
                onClose={() => setIsImageOpen(false)}
            />
        </article>
    );
};

export default ProductCard;
