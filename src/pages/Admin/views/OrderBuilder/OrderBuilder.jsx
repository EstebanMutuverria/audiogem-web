/**
 * OrderBuilder.jsx
 * Orquestador de pedidos de compra a proveedor: buscador compartido de
 * productos del catálogo, formulario de productos cargados a mano, line items
 * con steppers, proveedor, resumen de costo, listado de pedidos guardados y
 * persistencia en localStorage.
 * Compone useOrder, OrderItem, OrderSummary y el servicio orders.
 */

import { useState } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import { loadOrders, addOrder, deleteOrder } from '../../../../services/orders';
import { useOrder } from '../../hooks/useOrder';
import ProductSearch from '../../../../components/admin/ProductSearch';
import ManualProductForm from '../../../../components/admin/ManualProductForm';
import OrderItem from './OrderItem';
import OrderSummary from './OrderSummary';
import ComboDetailModal from '../ComboBuilder/ComboDetailModal';
import './OrderBuilder.css';

const OrderBuilder = () => {
    const {
        orderItems,
        supplierName,
        setSupplierName,
        totalBaseCost,
        isEmpty,
        addCatalogItem,
        addManualItem,
        updateQuantity,
        removeItem,
        clearOrder,
    } = useOrder();

    // Pedidos guardados en localStorage (se cargan una vez al montar)
    const [savedOrders, setSavedOrders] = useState(() => loadOrders());

    // Pedido seleccionado para mostrar en el modal de detalle
    const [detailOrder, setDetailOrder] = useState(null);

    // Error del guardado (proveedor incompleto)
    const [saveError, setSaveError] = useState('');

    // Fuerza el remonte del formulario manual al limpiar el pedido.
    const [manualFormKey, setManualFormKey] = useState(0);

    const handleClear = () => {
        clearOrder();
        setSaveError('');
        setManualFormKey((key) => key + 1);
    };

    const handleSave = () => {
        if (isEmpty || !supplierName.trim()) {
            setSaveError('Completá el nombre del proveedor para guardar el pedido.');
            return;
        }

        const order = {
            id: crypto.randomUUID(),
            supplierName: supplierName.trim(),
            items: orderItems.map(({ productId, name, unitCost, quantity, manual }) => ({
                productId: productId ?? null,
                name,
                unitCost,
                quantity,
                manual,
            })),
            createdAt: new Date().toISOString(),
        };

        const updated = addOrder(order);
        if (updated) {
            setSavedOrders(updated);
            setSaveError('');
            clearOrder();
        }
    };

    const handleDelete = (id) => {
        const updated = deleteOrder(id);
        if (updated) {
            setSavedOrders(updated);
        }
    };

    return (
        <section className="order-builder">
            <header className="order-builder__header">
                <div className="order-builder__heading">
                    <span className="order-builder__label">Nuevo pedido</span>
                    <p className="order-builder__hint">
                        Seleccioná productos del catálogo o cargá productos a mano,
                        ajustá cantidades y definí el proveedor para guardar el pedido.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleClear}
                    disabled={isEmpty && !supplierName}
                    className="order-builder__button-nuevo"
                >
                    Nuevo pedido
                </button>
            </header>

            <div className="order-builder__layout">
                {/* Columna izquierda: buscador + carga manual + line items */}
                <div className="order-builder__products">
                    <ProductSearch
                        id="order-product-search"
                        onSelect={addCatalogItem}
                    />
                    <ManualProductForm
                        key={manualFormKey}
                        idPrefix="order"
                        priceError="Ingresá un precio de costo mayor a $0."
                        onAdd={addManualItem}
                    />

                    {isEmpty ? (
                        <p className="order-builder__empty">
                            Agregá productos para armar el pedido.
                        </p>
                    ) : (
                        <ul className="order-builder__list">
                            {orderItems.map((item) => (
                                <li key={item.uid} className="order-builder__list-item">
                                    <OrderItem
                                        item={item}
                                        updateQuantity={updateQuantity}
                                        removeItem={removeItem}
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Columna derecha: proveedor + resumen + guardados */}
                <div className="order-builder__side">
                    <div className="order-builder__form">
                        <h3 className="order-builder__form-title">Datos del pedido</h3>

                        <div className="order-builder__field">
                            <label className="order-builder__field-label" htmlFor="order-supplier">
                                Proveedor <span className="order-builder__required">*</span>
                            </label>
                            <input
                                id="order-supplier"
                                type="text"
                                className="order-builder__input"
                                value={supplierName}
                                onChange={(e) => {
                                    setSupplierName(e.target.value);
                                    if (saveError) setSaveError('');
                                }}
                                required
                                placeholder="Nombre del proveedor"
                            />
                        </div>
                    </div>

                    <OrderSummary
                        totalBaseCost={totalBaseCost}
                        itemsCount={orderItems.length}
                        isEmpty={isEmpty}
                        supplierMissing={!supplierName.trim()}
                        onSave={handleSave}
                        error={saveError}
                    />

                    <div className="order-builder__saved">
                        <h3 className="order-builder__form-title">Pedidos guardados</h3>
                        {savedOrders.length === 0 ? (
                            <p className="order-builder__saved-empty">
                                Todavía no guardaste pedidos.
                            </p>
                        ) : (
                            <ul className="order-builder__saved-list">
                                {savedOrders.map((order) => (
                                    <li key={order.id} className="order-builder__saved-item">
                                        <button
                                            type="button"
                                            className="order-builder__saved-info"
                                            onClick={() => setDetailOrder(order)}
                                            aria-label={`Ver detalle del pedido ${order.supplierName}`}
                                            title="Ver detalle del pedido"
                                        >
                                            <span className="order-builder__saved-name">
                                                {order.supplierName}
                                            </span>
                                            <span className="order-builder__saved-meta">
                                                {order.items.length}{' '}
                                                {order.items.length === 1
                                                    ? 'producto'
                                                    : 'productos'}{' '}
                                                ·{' '}
                                                {new Date(order.createdAt).toLocaleDateString('es-AR')}
                                            </span>
                                        </button>
                                        <button
                                            type="button"
                                            className="order-builder__saved-delete"
                                            onClick={() => handleDelete(order.id)}
                                            aria-label={`Eliminar pedido ${order.supplierName}`}
                                            title="Eliminar pedido"
                                        >
                                            <FiTrash2 aria-hidden="true" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal de detalle de un pedido guardado */}
            <ComboDetailModal
                combo={detailOrder}
                isOpen={detailOrder !== null}
                onClose={() => setDetailOrder(null)}
                variant="pedido"
            />
        </section>
    );
};

export default OrderBuilder;
