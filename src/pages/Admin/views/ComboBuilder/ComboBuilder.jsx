/**
 * ComboBuilder.jsx
 * Orquestador de combos de administración: buscador compartido de productos
 * del catálogo, formulario de productos cargados a mano, line items con
 * steppers, nombre del combo, resumen de precios, listado de combos guardados
 * y persistencia en localStorage.
 * Compone useCombo, ComboItem, ComboSummary y el servicio combos.
 */

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiTrash2 } from 'react-icons/fi';
import { loadCombos, addCombo, deleteCombo } from '../../../../services/combos';
import { useCombo } from '../../hooks/useCombo';
import { parsePrice, formatPrice } from '../../../../utils/price';
import ProductSearch from '../../../../components/admin/ProductSearch';
import ManualProductForm from '../../../../components/admin/ManualProductForm';
import ComboItem from './ComboItem';
import ComboSummary from './ComboSummary';
import ComboDetailModal from './ComboDetailModal';
import { resolveComboTotals } from './comboTotals';
import './ComboBuilder.css';

const ComboBuilder = () => {
    const {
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
        updateQuantity,
        removeItem,
        setComboName,
        setDiscount,
        clearCombo,
    } = useCombo();

    // Combos guardados en localStorage (se cargan una vez al montar)
    const [savedCombos, setSavedCombos] = useState(() => loadCombos());

    // Combo seleccionado para mostrar en el modal de detalle
    const [detailCombo, setDetailCombo] = useState(null);

    // Fuerza el remonte del formulario manual al limpiar o guardar el combo.
    const [manualFormKey, setManualFormKey] = useState(0);

    const handleClear = () => {
        clearCombo();
        setManualFormKey((key) => key + 1);
    };

    const handleSave = () => {
        if (isEmpty || !isDiscountValid || !comboName.trim()) return;

        const combo = {
            id: crypto.randomUUID(),
            name: comboName.trim(),
            items: comboItems.map((item) =>
                item.manual
                    ? {
                          productId: null,
                          manual: true,
                          name: item.name,
                          price: item.price,
                          quantity: item.quantity,
                      }
                    : {
                          productId: item.product.id,
                          quantity: item.quantity,
                      }
            ),
            discount: parsePrice(discount),
            comboPrice, // ya es número derivado: totalSalePrice - discount
            createdAt: new Date().toISOString(),
        };

        const updated = addCombo(combo);
        if (updated) {
            setSavedCombos(updated);
            clearCombo();
            setManualFormKey((key) => key + 1);
        }
    };

    const handleDelete = (id) => {
        const updated = deleteCombo(id);
        if (updated) {
            setSavedCombos(updated);
        }
    };

    return (
        <section className="combo-builder">
            <header className="combo-builder__header">
                <div className="combo-builder__heading">
                    <span className="combo-builder__label">Nuevo combo</span>
                    <p className="combo-builder__hint">
                        Seleccioná productos del catálogo o cargá productos a
                        mano, ajustá cantidades y definí el precio del combo
                        para guardarlo.
                    </p>
                </div>
                <button onClick={handleClear} disabled={isEmpty && !comboName && !discount} className="combo-builder__button-nuevo">
                    Nuevo combo
                </button>
            </header>

            <div className="combo-builder__layout">
                {/* Columna izquierda: buscador + carga manual + line items */}
                <div className="combo-builder__products">
                    <ProductSearch
                        id="combo-product-search"
                        onSelect={addItem}
                    />
                    <ManualProductForm
                        key={manualFormKey}
                        idPrefix="combo"
                        priceError="Ingresá un precio de venta mayor a $0."
                        onAdd={addManualItem}
                    />

                    {isEmpty ? (
                        <p className="combo-builder__empty">
                            Agregá productos para armar el combo.
                        </p>
                    ) : (
                        <ul className="combo-builder__list">
                            <AnimatePresence initial={false}>
                                {comboItems.map((item) => (
                                    <motion.li
                                        key={item.uid}
                                        layout
                                        initial={{ opacity: 0, y: -8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.18 }}
                                        className="combo-builder__list-item"
                                    >
                                        <ComboItem
                                            item={item}
                                            updateQuantity={updateQuantity}
                                            removeItem={removeItem}
                                        />
                                    </motion.li>
                                ))}
                            </AnimatePresence>
                        </ul>
                    )}
                </div>

                {/* Columna derecha: nombre + resumen + guardados */}
                <div className="combo-builder__side">
                    <div className="combo-builder__form">
                        <h3 className="combo-builder__form-title">Datos del combo</h3>

                        <div className="combo-builder__field">
                            <label className="combo-builder__field-label" htmlFor="combo-name">
                                Nombre <span className="combo-builder__required">*</span>
                            </label>
                            <input
                                id="combo-name"
                                type="text"
                                className="combo-builder__input"
                                value={comboName}
                                onChange={(e) => setComboName(e.target.value)}
                                required
                                placeholder="Ej: Instalación completa"
                            />
                        </div>
                    </div>

                    <ComboSummary
                        totalSalePrice={totalSalePrice}
                        totalBasePrice={totalBasePrice}
                        maxDiscount={maxDiscount}
                        discount={discount}
                        isDiscountValid={isDiscountValid}
                        isEmpty={isEmpty}
                        comboName={comboName}
                        setDiscount={setDiscount}
                        onSave={handleSave}
                    />

                    <div className="combo-builder__saved">
                        <h3 className="combo-builder__form-title">Combos guardados</h3>
                        {savedCombos.length === 0 ? (
                            <p className="combo-builder__saved-empty">
                                Todavía no guardaste combos.
                            </p>
                        ) : (
                            <ul className="combo-builder__saved-list">
                                {savedCombos.map((combo) => (
                                    <li key={combo.id} className="combo-builder__saved-item">
                                        <button
                                            type="button"
                                            className="combo-builder__saved-info"
                                            onClick={() => setDetailCombo(combo)}
                                            aria-label={`Ver detalle del combo ${combo.name}`}
                                            title="Ver detalle del combo"
                                        >
                                            <span
                                                className="combo-builder__saved-name"
                                            >
                                                {combo.name}
                                            </span>
                                            <span className="combo-builder__saved-meta">
                                                {combo.items.length}{' '}
                                                {combo.items.length === 1
                                                    ? 'producto'
                                                    : 'productos'}{' '}
                                                ·{' '}
                                                {formatPrice(
                                                    resolveComboTotals(combo).finalPrice
                                                )}
                                            </span>
                                        </button>
                                        <button
                                            type="button"
                                            className="combo-builder__saved-delete"
                                            onClick={() => handleDelete(combo.id)}
                                            aria-label={`Eliminar combo ${combo.name}`}
                                            title="Eliminar combo"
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

            {/* Modal de detalle de un combo guardado */}
            <ComboDetailModal
                combo={detailCombo}
                isOpen={detailCombo !== null}
                onClose={() => setDetailCombo(null)}
            />
        </section>
    );
};

export default ComboBuilder;
