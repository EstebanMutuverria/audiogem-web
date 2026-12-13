/**
 * useBudget.js
 * Hook local de estado para construir presupuestos de administración.
 * Independiente del carrito de clientes: no persiste y no acopla
 * la lógica de cotizaciones con el cart del usuario.
 * Sigue el patrón de useCombo: items del catálogo y items manuales con uid.
 */

import { useCallback, useMemo, useState } from 'react';
import { parsePrice } from '../../../utils/price';

/**
 * Gestiona los line items de un presupuesto junto con sus totales derivados.
 * @returns {{ lineItems: Array, budgetTotal: number, totalBasePrice: number, profit: number, addItem: Function, addManualItem: Function, updateQuantity: Function, removeItem: Function, clearBudget: Function, isEmpty: boolean }}
 */
export const useBudget = () => {
    const [lineItems, setLineItems] = useState([]);

    /**
     * Agrega un producto del catálogo. Si ya existe, incrementa su cantidad;
     * si no, lo agrega como un nuevo line item con uid = product.id.
     */
    const addItem = useCallback((product) => {
        if (!product) return;

        setLineItems((prevItems) => {
            const existingIndex = prevItems.findIndex(
                (item) => !item.manual && item.product.id === product.id
            );
            if (existingIndex > -1) {
                return prevItems.map((item, index) =>
                    index === existingIndex
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prevItems, { uid: product.id, product, quantity: 1 }];
        });
    }, []);

    /**
     * Agrega un producto cargado a mano. Siempre crea una fila nueva
     * (no deduplica) con un uid propio generado por crypto.randomUUID().
     * El precio cargado es el de venta; su costo/base queda en $0.
     * @param {string} name - Nombre del producto.
     * @param {string} priceStr - Precio de venta ingresado (string).
     */
    const addManualItem = useCallback((name, priceStr) => {
        if (!name || !name.trim()) return;

        setLineItems((prevItems) => [
            ...prevItems,
            {
                uid: crypto.randomUUID(),
                manual: true,
                name: name.trim(),
                price: priceStr.trim(),
                quantity: 1,
            },
        ]);
    }, []);

    /**
     * Elimina un item del presupuesto por su uid.
     * @param {string|number} uid - Clave estable del item (product.id o UUID).
     */
    const removeItem = useCallback((uid) => {
        setLineItems((prevItems) => prevItems.filter((item) => item.uid !== uid));
    }, []);

    /**
     * Actualiza la cantidad de un item. Si la cantidad es menor o igual a 0,
     * elimina el line item.
     * @param {string|number} uid - Clave estable del item.
     * @param {number} quantity - Nueva cantidad.
     */
    const updateQuantity = useCallback(
        (uid, quantity) => {
            if (quantity <= 0) {
                removeItem(uid);
                return;
            }

            setLineItems((prevItems) =>
                prevItems.map((item) =>
                    item.uid === uid ? { ...item, quantity } : item
                )
            );
        },
        [removeItem]
    );

    /**
     * Vacía el presupuesto por completo.
     */
    const clearBudget = useCallback(() => {
        setLineItems([]);
    }, []);

    // Total de venta: precio del catálogo o precio manual, por cantidad.
    const budgetTotal = useMemo(() => {
        return lineItems.reduce((acc, item) => {
            const itemPrice = item.manual
                ? parsePrice(item.price)
                : parsePrice(item.product.price);
            return acc + itemPrice * item.quantity;
        }, 0);
    }, [lineItems]);

    // Total base: costo del catálogo por cantidad. Los manuales aportan 0.
    const totalBasePrice = useMemo(() => {
        return lineItems.reduce((acc, item) => {
            if (item.manual) return acc;
            return acc + parsePrice(item.product.base_price) * item.quantity;
        }, 0);
    }, [lineItems]);

    // Ganancia estimada: venta total menos costo total.
    const profit = budgetTotal - totalBasePrice;

    const isEmpty = lineItems.length === 0;

    return {
        lineItems,
        budgetTotal,
        totalBasePrice,
        profit,
        addItem,
        addManualItem,
        updateQuantity,
        removeItem,
        clearBudget,
        isEmpty,
    };
};

export default useBudget;
