/**
 * AdminContext.jsx
 * Contexto global para gestionar la autenticación del administrador.
 * La sesión se persiste en localStorage como un fingerprint SHA-256 de la
 * contraseña que autenticó. En cada carga de la app se compara ese fingerprint
 * con el de la contraseña actual: si la clave cambió, la sesión se invalida.
 */

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import ENVIRONMENT from '../environment/environment.js';

const AdminContext = createContext(null);

const SESSION_KEY = 'audiogem_admin_auth';
const HASH_PREFIX = 'sha256:';

/**
 * Calcula el fingerprint SHA-256 de una contraseña.
 * @param {string} password - Contraseña a hashear.
 * @returns {Promise<string>} Hash en hexadecimal.
 */
const hashPassword = async (password) => {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
};

export const AdminProvider = ({ children }) => {
    const [isAdmin, setIsAdmin] = useState(false);
    // Mientras se verifica la sesión guardada no se debe mostrar el login
    // ni el contenido protegido: evita parpadeos y falsos positivos.
    const [isSessionChecking, setIsSessionChecking] = useState(true);

    // Verifica al montar que la sesión guardada corresponda a la clave actual.
    useEffect(() => {
        let cancelled = false;

        const verifySession = async () => {
            const adminPassword = ENVIRONMENT.VITE_CLAVE_ADMIN;
            const storedSession = localStorage.getItem(SESSION_KEY);

            if (!adminPassword || !storedSession) {
                localStorage.removeItem(SESSION_KEY);
                if (!cancelled) {
                    setIsAdmin(false);
                    setIsSessionChecking(false);
                }
                return;
            }

            try {
                const currentFingerprint = `${HASH_PREFIX}${await hashPassword(adminPassword)}`;
                const isValid = storedSession === currentFingerprint;

                if (!isValid) {
                    localStorage.removeItem(SESSION_KEY);
                }

                if (!cancelled) {
                    setIsAdmin(isValid);
                    setIsSessionChecking(false);
                }
            } catch (error) {
                console.error('No se pudo verificar la sesión de admin:', error);
                localStorage.removeItem(SESSION_KEY);
                if (!cancelled) {
                    setIsAdmin(false);
                    setIsSessionChecking(false);
                }
            }
        };

        verifySession();

        return () => {
            cancelled = true;
        };
    }, []);

    /**
     * Intenta autenticar al admin comparando la contraseña con la variable de
     * entorno y persiste un fingerprint de esa clave para futuras visitas.
     * @param {string} password - Contraseña ingresada.
     * @returns {Promise<'ok'|'invalid'|'error'>} Resultado del intento.
     */
    const login = useCallback(async (password) => {
        const adminPassword = ENVIRONMENT.VITE_CLAVE_ADMIN;
        if (!adminPassword || password !== adminPassword) {
            return 'invalid';
        }

        try {
            const fingerprint = `${HASH_PREFIX}${await hashPassword(adminPassword)}`;
            localStorage.setItem(SESSION_KEY, fingerprint);
            setIsAdmin(true);
            return 'ok';
        } catch (error) {
            console.error('No se pudo guardar la sesión de admin:', error);
            return 'error';
        }
    }, []);

    const logout = useCallback(() => {
        setIsAdmin(false);
        localStorage.removeItem(SESSION_KEY);
    }, []);

    return (
        <AdminContext.Provider value={{ isAdmin, isSessionChecking, login, logout }}>
            {children}
        </AdminContext.Provider>
    );
};

/**
 * Hook para consumir el contexto admin.
 * Uso: const { isAdmin, isSessionChecking, login, logout } = useAdmin();
 */
export const useAdmin = () => {
    const ctx = useContext(AdminContext);
    if (!ctx) throw new Error('useAdmin debe usarse dentro de <AdminProvider>');
    return ctx;
};
