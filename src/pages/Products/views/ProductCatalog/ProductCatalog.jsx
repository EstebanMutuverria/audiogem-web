/**
 * ProductCatalog.jsx
 * Grid de productos filtrables.
 */

import ProductCard from '../../../../components/ui/ProductCard';
import './ProductCatalog.css';

/**
 * @param {Object} props
 * @param {Array<Object>} props.products - Productos publicados de la página actual
 * @param {() => void} [props.onClearFilters] - Si se pasa, el estado vacío muestra un botón para limpiar los filtros.
 */
const ProductCatalog = ({ products, onClearFilters }) => {
    return (
        <div className="catalog">
            <div className="catalog__grid">
                {products.length > 0 ? (
                    products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))
                ) : (
                    <div className="catalog__empty">
                        <span className="catalog__empty-icon">📂</span>
                        <h3 className="catalog__empty-title">No hay productos</h3>
                        <p className="catalog__empty-text">No encontramos productos con esos filtros.</p>
                        {onClearFilters && (
                            <button
                                type="button"
                                className="catalog__empty-action"
                                onClick={onClearFilters}
                            >
                                Limpiar filtros
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductCatalog;
