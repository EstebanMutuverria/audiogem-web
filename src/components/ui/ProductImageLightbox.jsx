/**
 * ProductImageLightbox.jsx
 * Overlay a pantalla completa para ver la imagen de un producto en detalle.
 * Se cierra con la cruz, con Escape o haciendo clic fuera de la imagen.
 */

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FiX } from 'react-icons/fi';
import './ProductImageLightbox.css';

const ProductImageLightbox = ({ src, alt, isOpen, onClose }) => {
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
                aria-label="Cerrar vista de imagen"
            >
                <FiX size={24} />
            </button>
            <img
                className="product-lightbox__image"
                src={src}
                alt={alt}
            />
        </div>,
        document.body
    );
};

export default ProductImageLightbox;
