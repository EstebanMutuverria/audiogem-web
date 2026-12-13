/**
 * BudgetBuilder.jsx
 * Orquestador de presupuestos de administración: buscador compartido de
 * productos del catálogo, formulario de productos cargados a mano, line items
 * con steppers, formulario de metadatos, resumen con ganancia en tiempo real
 * y descarga de PDF. Compone useBudget, BudgetItem, BudgetSummary y
 * buildBudgetPdf.
 */

import { useState } from 'react';
import { useBudget } from '../../hooks/useBudget';
import { buildBudgetPdf } from '../../utils/budgetPdf';
import { parsePrice } from '../../../../utils/price';
import ProductSearch from '../../../../components/admin/ProductSearch';
import ManualProductForm from '../../../../components/admin/ManualProductForm';
import BudgetItem from './BudgetItem';
import BudgetSummary from './BudgetSummary';
import './BudgetBuilder.css';

const BudgetBuilder = () => {
    const {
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
    } = useBudget();

    const [date, setDate] = useState('');
    const [clientName, setClientName] = useState('');
    const [vehicle, setVehicle] = useState('');
    const [validity, setValidity] = useState('');
    const [formError, setFormError] = useState('');
    const [manualFormKey, setManualFormKey] = useState(0);

    const handleClear = () => {
        clearBudget();
        setDate('');
        setClientName('');
        setVehicle('');
        setValidity('');
        setFormError('');
        setManualFormKey((key) => key + 1);
    };

    const handleDownload = async () => {
        if (isEmpty) return;

        if (!date) {
            setFormError('Completá la fecha para generar el presupuesto.');
            return;
        }
        setFormError('');

        // Solo campos públicos: name, price (numérico), quantity, subtotal e
        // imagen de catálogo (null en items manuales).
        // base_price jamás viaja al generador de PDF.
        const items = lineItems.map((item) => {
            const name = item.manual ? item.name : item.product.name;
            const price = item.manual
                ? parsePrice(item.price)
                : parsePrice(item.product.price);
            return {
                name,
                price,
                quantity: item.quantity,
                subtotal: price * item.quantity,
                image: item.manual ? null : (item.product?.image ?? null),
            };
        });

        // Empresa emisora fija: todos los presupuestos salen a nombre de
        // Audio Gem. El input de Empresa es solo informativo (readOnly).
        const header = { company: 'Audio Gem', date };
        if (clientName.trim()) header.clientName = clientName.trim();
        if (vehicle.trim()) header.vehicle = vehicle.trim();
        if (validity.trim()) header.validity = validity.trim();

        try {
            await buildBudgetPdf({ header, items });
        } catch {
            setFormError('No se pudo generar el presupuesto. Intentá de nuevo.');
        }
    };

    return (
        <section className="budget-builder">
            <header className="budget-builder__header">
                <div className="budget-builder__heading">
                    <span className="budget-builder__label">Nuevo presupuesto</span>
                    <p className="budget-builder__hint">
                        Seleccioná productos del catálogo o cargá productos a
                        mano, ajustá cantidades y completá los datos para
                        generar el PDF.
                    </p>
                </div>
                <button
                    type="button"
                    className="budget-builder__clear"
                    onClick={handleClear}
                    disabled={isEmpty}
                    title="Vaciar presupuesto y formulario"
                >
                    Nuevo presupuesto
                </button>
            </header>

            <div className="budget-builder__layout">
                {/* Columna izquierda: buscador + carga manual + line items */}
                <div className="budget-builder__products">
                    <ProductSearch
                        id="budget-product-search"
                        onSelect={addItem}
                    />
                    <ManualProductForm
                        key={manualFormKey}
                        idPrefix="budget"
                        priceError="Ingresá un precio de venta mayor a $0."
                        onAdd={addManualItem}
                    />

                    {isEmpty ? (
                        <p className="budget-builder__empty">
                            Todavía no elegiste productos. Agregá al menos uno desde el
                            catálogo o cargalo a mano para empezar a armar el presupuesto.
                        </p>
                    ) : (
                        <ul className="budget-builder__list">
                            {lineItems.map((item) => (
                                <li key={item.uid} className="budget-builder__list-item">
                                    <BudgetItem
                                        item={item}
                                        updateQuantity={updateQuantity}
                                        removeItem={removeItem}
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Columna derecha: metadatos + resumen */}
                <div className="budget-builder__side">
                    <form
                        className="budget-builder__form"
                        onSubmit={(e) => e.preventDefault()}
                        noValidate
                    >
                        <h3 className="budget-builder__form-title">Datos del presupuesto</h3>

                        <div className="budget-builder__field">
                            <label className="budget-builder__field-label" htmlFor="budget-company">
                                Empresa <span className="budget-builder__required">*</span>
                            </label>
                            <input
                                id="budget-company"
                                type="text"
                                className="budget-builder__input"
                                value='Audio Gem'
                                required
                                placeholder="Nombre de la empresa"
                                readOnly
                            />
                        </div>

                        <div className="budget-builder__field">
                            <label className="budget-builder__field-label" htmlFor="budget-date">
                                Fecha <span className="budget-builder__required">*</span>
                            </label>
                            <input
                                id="budget-date"
                                type="date"
                                className="budget-builder__input"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="budget-builder__field">
                            <label className="budget-builder__field-label" htmlFor="budget-client">
                                Nombre del cliente
                            </label>
                            <input
                                id="budget-client"
                                type="text"
                                className="budget-builder__input"
                                value={clientName}
                                onChange={(e) => setClientName(e.target.value)}
                                placeholder="Opcional"
                            />
                        </div>

                        <div className="budget-builder__field">
                            <label className="budget-builder__field-label" htmlFor="budget-vehicle">
                                Vehículo
                            </label>
                            <input
                                id="budget-vehicle"
                                type="text"
                                className="budget-builder__input"
                                value={vehicle}
                                onChange={(e) => setVehicle(e.target.value)}
                                placeholder="Opcional"
                            />
                        </div>

                        <div className="budget-builder__field">
                            <label className="budget-builder__field-label" htmlFor="budget-validity">
                                Validez
                            </label>
                            <input
                                id="budget-validity"
                                type="text"
                                className="budget-builder__input"
                                value={validity}
                                onChange={(e) => setValidity(e.target.value)}
                                placeholder="Opcional"
                            />
                        </div>

                        {formError && (
                            <p className="budget-builder__error" role="alert">
                                {formError}
                            </p>
                        )}
                    </form>

                    <BudgetSummary
                        budgetTotal={budgetTotal}
                        totalBasePrice={totalBasePrice}
                        profit={profit}
                        isEmpty={isEmpty}
                        onDownload={handleDownload}
                    />
                </div>
            </div>
        </section>
    );
};

export default BudgetBuilder;
