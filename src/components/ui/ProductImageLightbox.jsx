/**
 * ProductImageLightbox.jsx
 * Overlay a pantalla completa para ver la imagen de un producto en detalle.
 * Opcionalmente muestra la información detallada del producto junto a la imagen.
 * Se cierra con la cruz, con Escape o haciendo clic fuera de la imagen.
 */

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FiX } from 'react-icons/fi';
import './ProductImageLightbox.css';

const ProductImageLightbox = ({ src, alt, isOpen, onClose, product }) => {
    // Cerrar con Escape
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen || !src) return null;

    // Construir specs del producto (peso y dimensiones) cuando existan
    const specs = [];
    if (product) {
        if (product.weight != null) specs.push({ icon: '⚖️', label: `${product.weight} kg` });
        if (product.height != null && product.width != null && product.depth != null) {
            specs.push({
                icon: '📏',
                label: `Alto: ${product.height} × Ancho: ${product.width} × Profundo: ${product.depth} cm`,
            });
        }
    }

    return createPortal(
        <div
            className="product-lightbox__overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            role="dialog"
            aria-modal="true"
            aria-label={alt}
        >
            <button
                type="button"
                className="product-lightbox__close"
                onClick={onClose}
                aria-label="Cerrar vista de producto"
            >
                <FiX size={24} />
            </button>
            <div className="product-lightbox__content">
                <div className="product-lightbox__image-wrapper">
                    <img
                        className="product-lightbox__image"
                        src={src}
                        alt={alt}
                    />
                </div>
                {product && (
                    <div className="product-lightbox__info">
                        {product.badge && (
                            <span className="product-lightbox__badge">{product.badge}</span>
                        )}
                        <h2 className="product-lightbox__name">{product.name}</h2>
                        <span className="product-lightbox__category">{product.category}</span>
                        {product.brand && (
                            <span className="product-lightbox__brand">{product.brand}</span>
                        )}
                        <p className="product-lightbox__description">{product.description}</p>
                        <span className="product-lightbox__price">{product.price}</span>
                        {specs.length > 0 && (
                            <div className="product-lightbox__specs">
                                {specs.map((spec) => (
                                    <span
                                        key={spec.label}
                                        className="product-lightbox__spec"
                                    >
                                        <span
                                            className="product-lightbox__spec-icon"
                                            aria-hidden="true"
                                        >
                                            {spec.icon}
                                        </span>
                                        {spec.label}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};

export default ProductImageLightbox;
