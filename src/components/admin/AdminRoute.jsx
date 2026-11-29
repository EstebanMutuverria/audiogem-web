/**
 * AdminRoute.jsx
 * Guarda de acceso para rutas exclusivas de administración.
 * Si el usuario es admin, renderiza los children; si no, muestra el
 * modal de login de admin y oculta el contenido protegido.
 */

import { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import AdminLoginModal from '../layout/AdminLoginModal';

const AdminRoute = ({ children }) => {
    const { isAdmin, isSessionChecking } = useAdmin();
    const [dismissed, setDismissed] = useState(false);

    // Esperar la verificación de la sesión evita mostrar el modal o el
    // contenido protegido antes de saber si la clave actual sigue vigente.
    if (isSessionChecking) {
        return null;
    }

    if (isAdmin) {
        return children;
    }

    const showModal = !dismissed;

    return (
        <AdminLoginModal
            isOpen={showModal}
            onClose={() => setDismissed(true)}
        />
    );
};

export default AdminRoute;
