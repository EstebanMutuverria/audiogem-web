/**
 * useOrder.js
 * Hook local de estado para construir pedidos de compra a proveedor.
 * Sigue el patrón de useCombo/useBudget pero enfocado en costos: cada item
 * guarda su costo unitario (unitCost) y puede venir del catálogo
 * (manual: false) o cargarse a mano (manual: true, con uid propio).
 * El borrador se persiste en localStorage para sobrevivir a una recarga.
 */

import { useCallback, useMemo } from 'react';
import { usePersistentState } from '../../../hooks/usePersistentState';
import { parsePrice } from '../../../utils/price';

const DRAFT_KEY = 'audiogem_order_draft';

// Borrador vacío: items más el proveedor del formulario.
const EMPTY_DRAFT = {
    orderItems: [],
    supplierName: '',
};

/**
 * Gestiona el borrador de un pedido (line items y proveedor) junto con el
 * total de costo derivado y el flag de vacío, persistiéndolo en localStorage.
 * @returns {Object} Estado del pedido y acciones para modificarlo.
 */
export const useOrder = () => {
    const [draft, setDraft] = usePersistentState(DRAFT_KEY, EMPTY_DRAFT);
    const { orderItems, supplierName } = draft;

    /**
     * Agrega un producto del catálogo al pedido. Si ya existe un item con ese
     * productId, incrementa su cantidad; en caso contrario lo agrega como un
     * item nuevo con costo unitario = base_price del producto.
     * @param {Object} product - Producto del catálogo (con campo `id`).
     */
    const addCatalogItem = useCallback((product) => {
        if (!product) return;

        setDraft((prev) => {
            const existingIndex = prev.orderItems.findIndex(
                (item) => item.productId === product.id
            );
            const nextItems =
                existingIndex > -1
                    ? prev.orderItems.map((item, index) =>
                          index === existingIndex
                              ? { ...item, quantity: item.quantity + 1 }
                              : item
                      )
                    : [
                          ...prev.orderItems,
                          {
                              uid: product.id,
                              productId: product.id,
                              name: product.name,
                              image: product.image ?? null,
                              unitCost: parsePrice(product.base_price),
                              quantity: 1,
                              manual: false,
                          },
                      ];

            return { ...prev, orderItems: nextItems };
        });
    }, [setDraft]);

    /**
     * Agrega un producto cargado a mano. Siempre crea una fila nueva
     * (no dedupea) con un uid propio generado por crypto.randomUUID().
     * @param {string} name - Nombre del producto.
     * @param {string} priceStr - Precio de costo ingresado (string).
     */
    const addManualItem = useCallback((name, priceStr) => {
        if (!name || !name.trim()) return;

        setDraft((prev) => ({
            ...prev,
            orderItems: [
                ...prev.orderItems,
                {
                    uid: crypto.randomUUID(),
                    productId: null,
                    name: name.trim(),
                    image: null,
                    unitCost: parsePrice(priceStr),
                    quantity: 1,
                    manual: true,
                },
            ],
        }));
    }, [setDraft]);

    /**
     * Elimina un item del pedido por su uid.
     * @param {string|number} uid - Clave estable del item.
     */
    const removeItem = useCallback((uid) => {
        setDraft((prev) => ({
            ...prev,
            orderItems: prev.orderItems.filter((item) => item.uid !== uid),
        }));
    }, [setDraft]);

    /**
     * Actualiza la cantidad de un item. Si la cantidad es <= 0, elimina el item.
     * @param {string|number} uid - Clave estable del item.
     * @param {number} quantity - Nueva cantidad.
     */
    const updateQuantity = useCallback(
        (uid, quantity) => {
            if (quantity <= 0) {
                removeItem(uid);
                return;
            }

            setDraft((prev) => ({
                ...prev,
                orderItems: prev.orderItems.map((item) =>
                    item.uid === uid ? { ...item, quantity } : item
                ),
            }));
        },
        [removeItem, setDraft]
    );

    /**
     * Vacía el pedido por completo (items y proveedor).
     */
    const clearOrder = useCallback(() => {
        setDraft({ ...EMPTY_DRAFT, orderItems: [] });
    }, [setDraft]);

    /**
     * Actualiza el nombre del proveedor.
     * @param {string} value - Nombre del proveedor.
     */
    const setSupplierName = useCallback((value) => {
        setDraft((prev) => ({ ...prev, supplierName: value }));
    }, [setDraft]);

    // Total de costo: suma de unitCost * quantity por item.
    const totalBaseCost = useMemo(() => {
        return orderItems.reduce((acc, item) => acc + item.unitCost * item.quantity, 0);
    }, [orderItems]);

    const isEmpty = orderItems.length === 0;

    return {
        orderItems,
        supplierName,
        setSupplierName,
        totalBaseCost,
        isEmpty,
        addCatalogItem,
        addManualItem,
        removeItem,
        updateQuantity,
        clearOrder,
    };
};

export default useOrder;
