/**
 * ManualProductForm.jsx
 * Formulario compartido para cargar un producto a mano (nombre + precio).
 * Valida nombre y precio mayor a $0 antes de delegar el alta al builder.
 * Lo usan Presupuestos, Combos y Pedidos.
 */

import { useState } from 'react';
import { parsePrice } from '../../utils/price';
import './ManualProductForm.css';

/**
 * @param {Object} props
 * @param {string} props.idPrefix - Prefijo para los ids de los inputs.
 * @param {string} [props.label] - Label visible del campo.
 * @param {string} [props.priceError] - Mensaje si el precio no es mayor a $0.
 * @param {(name: string, priceStr: string) => void} props.onAdd - Alta del producto manual.
 */
const ManualProductForm = ({
    idPrefix,
    label = 'Producto no cargado (a mano)',
    priceError = 'Ingresá un precio mayor a $0.',
    onAdd,
}) => {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [error, setError] = useState('');

    const handleAdd = () => {
        if (!name.trim()) {
            setError('Ingresá el nombre del producto.');
            return;
        }
        if (parsePrice(price) <= 0) {
            setError(priceError);
            return;
        }

        onAdd(name.trim(), price.trim());
        setName('');
        setPrice('');
        setError('');
    };

    return (
        <div className="manual-product">
            <label
                className="manual-product__label"
                htmlFor={`${idPrefix}-manual-name`}
            >
                {label}
            </label>
            <div className="manual-product__row">
                <input
                    id={`${idPrefix}-manual-name`}
                    type="text"
                    className="manual-product__input manual-product__input--name"
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError('');
                    }}
                    placeholder="Nombre del producto"
                    autoComplete="off"
                    aria-describedby={error ? `${idPrefix}-manual-error` : undefined}
                />
                <input
                    id={`${idPrefix}-manual-price`}
                    type="text"
                    className="manual-product__input manual-product__input--price"
                    value={price}
                    onChange={(e) => {
                        setPrice(e.target.value);
                        if (error) setError('');
                    }}
                    placeholder="$"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-label="Precio"
                    aria-describedby={error ? `${idPrefix}-manual-error` : undefined}
                />
                <button
                    type="button"
                    className="manual-product__add"
                    onClick={handleAdd}
                >
                    Agregar
                </button>
            </div>
            {error && (
                <p
                    id={`${idPrefix}-manual-error`}
                    className="manual-product__error"
                    role="alert"
                >
                    {error}
                </p>
            )}
        </div>
    );
};

export default ManualProductForm;
