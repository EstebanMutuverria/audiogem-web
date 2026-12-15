/**
 * ProductsPage.jsx
 * Página de catálogo informativo con filtrado por categoría y búsqueda en tiempo real.
 */

import { useState, useMemo, useRef, useEffect } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import { ALL_PRODUCTS } from '../../services/products-all.js';
import { CATEGORIES } from '../../services/products-categories.js';
import CATEGORY_NAMES from '../../constants/category_names.js';
import { useAdmin } from '../../context/AdminContext';
import Pagination from '../../components/ui/Pagination';
import FilterSelect from './views/FilterSelect/FilterSelect';
import ProductCatalog from './views/ProductCatalog/ProductCatalog';
import './ProductsPage.css';

const ALL_FILTER = 'all';
const CAJONES_FILTER = CATEGORY_NAMES.CAJONES;
const PRODUCTS_PER_PAGE = 12;

// Cajones solo son visibles para administradores
const isCategoryAllowed = (categoryId, isAdmin) => categoryId !== CAJONES_FILTER || isAdmin;

// Mapa de etiquetas para la búsqueda por categoría (evita un find por producto)
const CATEGORY_LABELS = new Map(CATEGORIES.map(category => [category.id, category.label]));

const ProductsPage = () => {
    const [activeCategory, setActiveCategory] = useState(ALL_FILTER);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [activeBrand, setActiveBrand] = useState(ALL_FILTER);
    const catalogRef = useRef(null);
    // Scroll pendiente post-render: al ir a la última página el grid se
    // achica y un scrollIntoView previo al commit se cancela solo.
    const pendingScrollRef = useRef(false);
    const { isAdmin } = useAdmin();

    // Filtrar categorías visibles: Cajones solo para admin
    const visibleCategories = useMemo(
        () => CATEGORIES.filter(cat => isCategoryAllowed(cat.id, isAdmin)),
        [isAdmin]
    );

    // Productos visibles según permisos de admin (cajones solo para admin)
    const adminVisibleProducts = useMemo(
        () => ALL_PRODUCTS.filter(p => isCategoryAllowed(p.category, isAdmin)),
        [isAdmin]
    );

    // Categoría efectiva: si la activa deja de estar permitida, se muestra "Todos"
    const effectiveCategory = isCategoryAllowed(activeCategory, isAdmin)
        ? activeCategory
        : ALL_FILTER;

    // Productos publicados y visibles (base de conteos y filtros)
    const publishedProducts = useMemo(
        () => adminVisibleProducts.filter(p => p.state === true),
        [adminVisibleProducts]
    );

    // Opciones de los dropdowns con conteo de productos publicados
    const categoryOptions = useMemo(
        () => [
            { value: ALL_FILTER, label: 'Todas las categorías', count: publishedProducts.length },
            ...visibleCategories.map(cat => ({
                value: cat.id,
                label: cat.label,
                count: publishedProducts.filter(p => p.category === cat.id).length,
            })),
        ],
        [publishedProducts, visibleCategories]
    );

    const brandOptions = useMemo(() => {
        const counts = new Map();
        publishedProducts.forEach(product => {
            if (!product.brand) return;
            counts.set(product.brand, (counts.get(product.brand) ?? 0) + 1);
        });
        const brands = [...counts.entries()]
            .map(([brand, count]) => ({ value: brand, label: brand, count }))
            .sort((a, b) => a.label.localeCompare(b.label, 'es'));
        return [
            { value: ALL_FILTER, label: 'Todas las marcas', count: publishedProducts.length },
            ...brands,
        ];
    }, [publishedProducts]);

    // Productos base filtrados por categoría y marca activas (solo los publicados)
    const baseFilteredProducts = useMemo(() => {
        const byCategory = effectiveCategory === ALL_FILTER
            ? publishedProducts
            : publishedProducts.filter(p => p.category === effectiveCategory);

        return activeBrand === ALL_FILTER
            ? byCategory
            : byCategory.filter(p => p.brand === activeBrand);
    }, [effectiveCategory, activeBrand, publishedProducts]);

    // Búsqueda en tiempo real por nombre, descripción y categoría
    const filteredProducts = useMemo(() => {
        if (!searchQuery.trim()) return baseFilteredProducts;

        const query = searchQuery.toLowerCase().trim();

        return baseFilteredProducts.filter(product => {
            // Buscar en nombre (siempre existe)
            const nameMatch = product.name.toLowerCase().includes(query);
            // Buscar en descripción (puede ser null/undefined)
            const description = product.description ?? '';
            const descMatch = description.toLowerCase().includes(query);
            // Buscar en categoría (usar el label de la categoría)
            const categoryLabel = (CATEGORY_LABELS.get(product.category) ?? '').toLowerCase();
            const categoryMatch = categoryLabel.includes(query);

            return nameMatch || descMatch || categoryMatch;
        });
    }, [baseFilteredProducts, searchQuery]);

    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));
    // Clamp defensivo por si el listado se achica (filtro, búsqueda, permisos)
    const activePage = Math.min(currentPage, totalPages);

    const paginatedProducts = useMemo(() => {
        const start = (activePage - 1) * PRODUCTS_PER_PAGE;
        return filteredProducts.slice(start, start + PRODUCTS_PER_PAGE);
    }, [activePage, filteredProducts]);

    // Scroll to the catalog top AFTER the new page renders (layout stable),
    // so the shrink on the last page can't cancel the smooth scroll.
    useEffect(() => {
        if (!pendingScrollRef.current) return;
        pendingScrollRef.current = false;
        catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, [activePage]);

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages || page === activePage) return;
        pendingScrollRef.current = true;
        setCurrentPage(page);
    };

    const handleCategoryChange = (category) => {
        setActiveCategory(category);
        setCurrentPage(1);
    };

    const handleBrandChange = (brand) => {
        setActiveBrand(brand);
        setCurrentPage(1);
    };

    const handleClearFilters = () => {
        setActiveCategory(ALL_FILTER);
        setActiveBrand(ALL_FILTER);
        setSearchQuery('');
        setCurrentPage(1);
    };

    const hasActiveFilters =
        effectiveCategory !== ALL_FILTER || activeBrand !== ALL_FILTER || searchQuery.trim() !== '';

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        setCurrentPage(1);
    };

    return (
        <div className="container section">
            <div className="section-header section-header--center">
                <span className="section-label">Nuestro Catálogo</span>
                <h1 className="section-title">Encontrá el sonido perfecto</h1>
                <p className="section-subtitle">
                    Explorá nuestra amplia gama de productos de alta fidelidad.
                    Cada pieza está seleccionada para ofrecer el mejor rendimiento.
                </p>
            </div>

            <div className="products-page__search">
                <label htmlFor="product-search" className="visually-hidden">Buscar productos</label>
                <div className="search-wrapper">
                    <span className="search-icon" aria-hidden="true">
                        <FiSearch />
                    </span>
                    <input
                        type="search"
                        id="product-search"
                        className="search-input"
                        placeholder="Buscar por nombre, descripción o categoría..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        aria-describedby={searchQuery ? 'search-hint' : undefined}
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            className="search-clear"
                            onClick={handleClearSearch}
                            aria-label="Limpiar búsqueda"
                        >
                            <FiX />
                        </button>
                    )}
                </div>
                {searchQuery && (
                    <span id="search-hint" className="search-hint">
                        Mostrando <strong>{filteredProducts.length}</strong> de {baseFilteredProducts.length} productos
                    </span>
                )}
            </div>

            <div className="products-page__filters">
                <FilterSelect
                    id="category-filter"
                    label="Categoría"
                    value={effectiveCategory}
                    onChange={handleCategoryChange}
                    options={categoryOptions}
                    searchable
                    searchPlaceholder="Buscar categoría..."
                />
                <FilterSelect
                    id="brand-filter"
                    label="Marca"
                    value={activeBrand}
                    onChange={handleBrandChange}
                    options={brandOptions}
                    searchable
                    searchPlaceholder="Buscar marca..."
                />
            </div>

            <div ref={catalogRef} className="products-page__catalog">
                <ProductCatalog
                    products={paginatedProducts}
                    onClearFilters={hasActiveFilters ? handleClearFilters : undefined}
                />
            </div>

            {totalPages > 1 && (
                <Pagination
                    currentPage={activePage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    label="Paginación del catálogo"
                />
            )}
        </div>
    );
};

export default ProductsPage;
