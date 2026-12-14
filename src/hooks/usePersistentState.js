/**
 * usePersistentState.js
 * Hook genérico de estado persistido en localStorage.
 * Lee el valor guardado de forma lazy al montar y escribe cada cambio,
 * siguiendo el mismo patrón que CartContext (try/catch en ambos sentidos).
 */

import { useEffect, useState } from 'react';

/**
 * Estado de React sincronizado con una clave de localStorage.
 * Si no hay nada guardado o el JSON es inválido, usa initialValue.
 * @param {string} key - Clave de localStorage.
 * @param {*} initialValue - Valor inicial de fallback.
 * @returns {[*, Function]} Par [valor, setter], igual que useState.
 */
export const usePersistentState = (key, initialValue) => {
    const [value, setValue] = useState(() => {
        try {
            const stored = localStorage.getItem(key);
            if (stored === null) return initialValue;
            const parsed = JSON.parse(stored);
            return parsed !== null && parsed !== undefined ? parsed : initialValue;
        } catch (error) {
            console.error(`Error cargando "${key}" desde localStorage:`, error);
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error(`Error guardando "${key}" en localStorage:`, error);
        }
    }, [key, value]);

    return [value, setValue];
};

export default usePersistentState;
