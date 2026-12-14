/**
 * useBudget.js
 * Hook local de estado para construir presupuestos de administración.
 * Independiente del carrito de clientes: el borrador completo (line items y
 * metadatos del formulario) se persiste en localStorage para sobrevivir a
 * una recarga de página.
 * Sigue el patrón de useCombo: items del catálogo y items manuales con uid.
 */

import { useCallback, useMemo } from 'react';
import { usePersistentState } from '../../../hooks/usePersistentState';
import { parsePrice } from '../../../utils/price';

const DRAFT_KEY = 'audiogem_budget_draft';

// Borrador vacío: line items más los metadatos del formulario.
const EMPTY_DRAFT = {
    lineItems: [],
    date: '',
    clientName: '',
    vehicle: '',
    validity: '',
};

/**
 * Gestiona el borrador de un presupuesto (line items y metadatos) junto con
 * sus totales derivados, persistiéndolo en localStorage.
 * @returns {{ lineItems: Array, date: string, clientName: string, vehicle: string, validity: string, budgetTotal: number, totalBasePrice: number, profit: number, addItem: Function, addManualItem: Function, updateQuantity: Function, removeItem: Function, clearBudget: Function, setDate: Function, setClientName: Function, setVehicle: Function, setValidity: Function, isEmpty: boolean }}
 */
export const useBudget = () => {
    const [draft, setDraft] = usePersistentState(DRAFT_KEY, EMPTY_DRAFT);
    const { lineItems, date, clientName, vehicle, validity } = draft;

    /**
     * Agrega un producto del catálogo. Si ya existe, incrementa su cantidad;
     * si no, lo agrega como un nuevo line item con uid = product.id.
     */
    const addItem = useCallback((product) => {
        if (!product) return;

        setDraft((prev) => {
            const existingIndex = prev.lineItems.findIndex(
                (item) => !item.manual && item.product.id === product.id
            );
            const nextItems =
                existingIndex > -1
                    ? prev.lineItems.map((item, index) =>
                          index === existingIndex
                              ? { ...item, quantity: item.quantity + 1 }
                              : item
                      )
                    : [...prev.lineItems, { uid: product.id, product, quantity: 1 }];

            return { ...prev, lineItems: nextItems };
        });
    }, [setDraft]);

    /**
     * Agrega un producto cargado a mano. Siempre crea una fila nueva
     * (no deduplica) con un uid propio generado por crypto.randomUUID().
     * El precio cargado es el de venta; su costo/base queda en $0.
     * @param {string} name - Nombre del producto.
     * @param {string} priceStr - Precio de venta ingresado (string).
     */
    const addManualItem = useCallback((name, priceStr) => {
        if (!name || !name.trim()) return;

        setDraft((prev) => ({
            ...prev,
            lineItems: [
                ...prev.lineItems,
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
     * Elimina un item del presupuesto por su uid.
     * @param {string|number} uid - Clave estable del item (product.id o UUID).
     */
    const removeItem = useCallback((uid) => {
        setDraft((prev) => ({
            ...prev,
            lineItems: prev.lineItems.filter((item) => item.uid !== uid),
        }));
    }, [setDraft]);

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

            setDraft((prev) => ({
                ...prev,
                lineItems: prev.lineItems.map((item) =>
                    item.uid === uid ? { ...item, quantity } : item
                ),
            }));
        },
        [removeItem, setDraft]
    );

    /**
     * Vacía el presupuesto por completo (items y metadatos).
     */
    const clearBudget = useCallback(() => {
        setDraft({ ...EMPTY_DRAFT, lineItems: [] });
    }, [setDraft]);

    // Setters de metadatos del formulario.
    const setDate = useCallback((value) => {
        setDraft((prev) => ({ ...prev, date: value }));
    }, [setDraft]);

    const setClientName = useCallback((value) => {
        setDraft((prev) => ({ ...prev, clientName: value }));
    }, [setDraft]);

    const setVehicle = useCallback((value) => {
        setDraft((prev) => ({ ...prev, vehicle: value }));
    }, [setDraft]);

    const setValidity = useCallback((value) => {
        setDraft((prev) => ({ ...prev, validity: value }));
    }, [setDraft]);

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
        date,
        clientName,
        vehicle,
        validity,
        budgetTotal,
        totalBasePrice,
        profit,
        addItem,
        addManualItem,
        updateQuantity,
        removeItem,
        clearBudget,
        setDate,
        setClientName,
        setVehicle,
        setValidity,
        isEmpty,
    };
};

export default useBudget;
