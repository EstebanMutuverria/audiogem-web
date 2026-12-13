/**
 * filterCatalogProducts.js
 * Regla única de búsqueda para los buscadores del panel admin: productos
 * activos que coincidan por nombre, categoría o marca.
 */

/**
 * Producto del catálogo tal como lo consume el buscador compartido.
 * @typedef {Object} CatalogProduct
 * @property {number} id - Id asignado en products-all.js (índice + 1).
 * @property {string} name - Nombre comercial del producto.
 * @property {string} category - Categoría en minúsculas (ej: subwoofers).
 * @property {string|null} [brand] - Marca; null cuando no está cargada.
 * @property {boolean} state - true si el producto está activo.
 */

/**
 * Normaliza texto para comparar: minúsculas, sin acentos y sin espacios
 * sobrantes.
 * @param {string} value - Texto a normalizar.
 * @returns {string} Texto normalizado.
 */
const normalize = (value) =>
    (value || '')
        .toString()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

/**
 * Filtra el catálogo por nombre, categoría o marca. Con varios términos,
 * todos deben aparecer en alguno de esos campos.
 * @param {CatalogProduct[]} products - Catálogo completo (ALL_PRODUCTS).
 * @param {string} query - Texto ingresado en el buscador.
 * @returns {CatalogProduct[]} Productos activos que coinciden con la búsqueda.
 */
export const filterCatalogProducts = (products, query) => {
    const terms = normalize(query).trim().split(/\s+/).filter(Boolean);

    return products.filter((product) => {
        if (product.state !== true) return false;
        if (terms.length === 0) return true;

        const haystack = [
            normalize(product.name),
            normalize(product.category),
            normalize(product.brand),
        ].join(' ');

        return terms.every((term) => haystack.includes(term));
    });
};
