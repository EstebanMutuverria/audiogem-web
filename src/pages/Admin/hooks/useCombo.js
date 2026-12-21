/**
 * useCombo.js
 * Hook local de estado para construir combos de administración.
 * Sigue el patrón de useBudget pero agrega campos de nombre, descuento
 * ingresado a mano, y derivaciones de dual pricing (venta + base).
 * El precio final del combo se calcula como: venta total - descuento.
 * El borrador se persiste en localStorage para sobrevivir a una recarga.
 */

import { useCallback, useMemo } from 'react';
import { usePersistentState } from '../../../hooks/usePersistentState';
import { parsePrice } from '../../../utils/price';

const DRAFT_KEY = 'audiogem_combo_draft';

// Borrador vacío: items más los campos del formulario de combo.
const EMPTY_DRAFT = {
    comboItems: [],
    comboName: '',
    discount: '',
};

/**
 * Gestiona el borrador de un combo (line items, nombre y descuento) junto con
 * precios derivados y validación, persistiéndolo en localStorage.
 * @returns {Object} Estado del combo y acciones para modificarlo.
 */
export const useCombo = () => {
    const [draft, setDraft] = usePersistentState(DRAFT_KEY, EMPTY_DRAFT);
    const { comboItems, comboName, discount } = draft;

    /**
     * Agrega un producto al combo. Si ya existe, incrementa su cantidad.
     * @param {Object} product - Producto del catálogo (con campo `id`).
     */
    const addItem = useCallback((product) => {
        if (!product) return;

        setDraft((prev) => {
            const existingIndex = prev.comboItems.findIndex(
                (item) => !item.manual && item.product.id === product.id
            );
            const nextItems =
                existingIndex > -1
                    ? prev.comboItems.map((item, index) =>
                          index === existingIndex
                              ? { ...item, quantity: item.quantity + 1 }
                              : item
                      )
                    : [...prev.comboItems, { product, quantity: 1, uid: product.id }];

            return { ...prev, comboItems: nextItems };
        });
    }, [setDraft]);

    /**
     * Agrega un producto cargado a mano. Siempre crea una fila nueva
     * (no dedupea) con un uid propio generado por crypto.randomUUID().
     * El precio cargado es el de venta; su costo/base queda en $0.
     * @param {string} name - Nombre del producto.
     * @param {string} priceStr - Precio de venta ingresado (string).
     */
    const addManualItem = useCallback((name, priceStr) => {
        if (!name || !name.trim()) return;

        setDraft((prev) => ({
            ...prev,
            comboItems: [
                ...prev.comboItems,
                {
                    uid: crypto.randomUUID(),
                    manual: true,
                    name: name.trim(),
                    price: priceStr.trim(),
                    quantity: 1,
                },
            ],
        }));
    }, [setDraft]);

    /**
     * Elimina un item del combo por su uid.
     * Si el combo queda vacío, limpia también el descuento.
     * @param {string|number} uid - Clave estable del item (product.id o UUID).
     */
    const removeItem = useCallback((uid) => {
        setDraft((prev) => {
            const nextItems = prev.comboItems.filter((item) => item.uid !== uid);
            return {
                ...prev,
                comboItems: nextItems,
                discount: nextItems.length === 0 ? '' : prev.discount,
            };
        });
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
                comboItems: prev.comboItems.map((item) =>
                    item.uid === uid ? { ...item, quantity } : item
                ),
            }));
        },
        [removeItem, setDraft]
    );

    /**
     * Vacía el combo por completo (items, nombre y descuento).
     */
    const clearCombo = useCallback(() => {
        setDraft({ ...EMPTY_DRAFT, comboItems: [] });
    }, [setDraft]);

    // Setters de los campos del formulario.
    const setComboName = useCallback((value) => {
        setDraft((prev) => ({ ...prev, comboName: value }));
    }, [setDraft]);

    const setDiscount = useCallback((value) => {
        setDraft((prev) => ({ ...prev, discount: value }));
    }, [setDraft]);

    // Total de venta: parsePrice(product.price) * quantity por item.
    // Los items manuales suman su precio cargado a mano; su base es $0.
    const totalSalePrice = useMemo(() => {
        return comboItems.reduce((acc, item) => {
            const itemPrice = item.manual
                ? parsePrice(item.price)
                : parsePrice(item.product.price);
            return acc + itemPrice * item.quantity;
        }, 0);
    }, [comboItems]);

    // Total base: parsePrice(product.base_price) * quantity por item.
    // Si base_price es null o "", su contribución es 0. Los items manuales
    // no tienen costo base cargado: contribuyen 0.
    const totalBasePrice = useMemo(() => {
        return comboItems.reduce((acc, item) => {
            if (item.manual) return acc;
            const basePrice = parsePrice(item.product.base_price);
            return acc + basePrice * item.quantity;
        }, 0);
    }, [comboItems]);

    // Descuento máximo posible entre venta y base.
    const maxDiscount = totalSalePrice - totalBasePrice;

    // Descuento ingresado a mano, parseado a número.
    const parsedDiscount =
        discount && discount.trim() !== '' ? parsePrice(discount) : 0;

    // Precio final del combo: se calcula solo como venta total - descuento.
    const comboPrice = totalSalePrice - parsedDiscount;

    // Validación: el descuento no puede superar el descuento máximo
    // (venta - base) para no vender por debajo del costo y perder dinero.
    const isDiscountValid = useMemo(() => {
        const parsed = parsePrice(discount || 0);
        return parsed >= 0 && parsed <= maxDiscount;
    }, [discount, maxDiscount]);

    const isEmpty = comboItems.length === 0;

    return {
        comboItems,
        comboName,
        discount,
        comboPrice,
        totalSalePrice,
        totalBasePrice,
        maxDiscount,
        isDiscountValid,
        isEmpty,
        addItem,
        addManualItem,
        removeItem,
        updateQuantity,
        setComboName,
        setDiscount,
        clearCombo,
    };
};

export default useCombo;
