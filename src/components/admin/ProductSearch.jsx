/**
 * ProductSearch.jsx
 * Buscador único de productos del catálogo para el panel admin. Filtra
 * productos activos por nombre, categoría o marca y notifica el producto
 * elegido. Lo usan Presupuestos, Combos y Pedidos.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { ALL_PRODUCTS } from '../../services/productsData';
import { filterCatalogProducts } from '../../utils/filterCatalogProducts';
import CATEGORY_NAMES from '../../constants/category_names.js';
import './ProductSearch.css';

const CATEGORY_ICONS = {
    [CATEGORY_NAMES.ESTEREOS]: '🎵',
    [CATEGORY_NAMES.PARLANTES]: '🔊',
    [CATEGORY_NAMES.SUBWOOFERS]: '💥',
    [CATEGORY_NAMES.POTENCIAS]: '⚡',
    [CATEGORY_NAMES.ACCESORIOS]: '🔧',
    [CATEGORY_NAMES.DRIVERS]: '📣',
    [CATEGORY_NAMES.MEDIOS]: '🎶',
    [CATEGORY_NAMES.TWEETERS]: '✨',
    [CATEGORY_NAMES.CAJONES]: '📦',
};
const FALLBACK_CATEGORY_ICON = CATEGORY_ICONS[CATEGORY_NAMES.ESTEREOS];

/**
 * @param {Object} props
 * @param {string} props.id - Id base para el input y la lista de opciones.
 * @param {string} [props.label] - Label visible del campo.
 * @param {string} [props.placeholder] - Placeholder del input.
 * @param {(product: CatalogProduct) => void} props.onSelect - Se invoca al elegir un producto.
 */
const ProductSearch = ({
    id,
    label = 'Producto del catálogo',
    placeholder = 'Buscar por nombre, categoría o marca…',
    onSelect,
}) => {
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const results = useMemo(
        () => filterCatalogProducts(ALL_PRODUCTS, query),
        [query]
    );

    // Cierra el dropdown al hacer clic o tocar fuera del buscador.
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('pointerdown', handleClickOutside);
        return () => document.removeEventListener('pointerdown', handleClickOutside);
    }, []);

    const handleSelect = (product) => {
        onSelect(product);
        setQuery('');
        setIsOpen(false);
    };

    return (
        <div className="product-search">
            <label className="product-search__label" htmlFor={id}>
                {label}
            </label>
            <div className="product-search__control" ref={containerRef}>
                <div className="product-search__icon">
                    <FiSearch aria-hidden="true" />
                </div>
                <input
                    id={id}
                    className="product-search__input"
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    placeholder={placeholder}
                    autoComplete="off"
                    aria-label="Buscar producto del catálogo"
                />
                {isOpen && (
                    <ul
                        className="product-search__list"
                        aria-label="Resultados de productos"
                    >
                        {results.length > 0 ? (
                            results.map((product) => {
                                const icon = CATEGORY_ICONS[product.category] ?? FALLBACK_CATEGORY_ICON;
                                return (
                                    <li key={product.id}>
                                        <button
                                            type="button"
                                            className="product-search__option"
                                            onClick={() => handleSelect(product)}
                                        >
                                            <div className="product-search__option-thumb">
                                                {product.image ? (
                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        loading="lazy"
                                                        width={48}
                                                        height={48}
                                                    />
                                                ) : (
                                                    <span
                                                        className="product-search__option-thumb-icon"
                                                        aria-hidden="true"
                                                    >
                                                        {icon}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="product-search__option-detail">
                                                <span className="product-search__option-name">
                                                    {product.name}
                                                </span>
                                                <span className="product-search__option-meta">
                                                    {[product.category, product.brand]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                </span>
                                            </div>
                                        </button>
                                    </li>
                                );
                            })
                        ) : (
                            <li className="product-search__empty">
                                {query.trim()
                                    ? `Sin resultados para "${query.trim()}"`
                                    : 'Escribí para buscar productos…'}
                            </li>
                        )}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default ProductSearch;
