/**
 * BudgetItem.jsx
 * Fila de un line item dentro del presupuesto: nombre del producto (con badge
 * "Manual" para productos cargados a mano), precio unitario de venta, costo
 * base (admin-only), steppers de cantidad, subtotal de la línea y acción de
 * quitar. Refleja el patrón de steppers/subtotal de ComboItem.jsx.
 */

import { useAdmin } from '../../../../context/AdminContext';
import ProductThumb from '../../../../components/admin/ProductThumb';
import { formatPrice, parsePrice } from '../../../../utils/price';
import './BudgetItem.css';

/**
 * @param {Object} props
 * @param {{ uid: string|number, product?: Object, quantity: number, manual?: boolean, name?: string, price?: string|number }} props.item - Line item del presupuesto.
 * @param {(uid: string|number, quantity: number) => void} props.updateQuantity
 * @param {(uid: string|number) => void} props.removeItem
 */
const BudgetItem = ({ item, updateQuantity, removeItem }) => {
    const { quantity } = item;
    const isManual = item.manual === true;
    const { isAdmin } = useAdmin();

    // Los items manuales guardan nombre y precio de venta propios.
    const name = isManual ? item.name : item.product.name;
    const price = isManual ? item.price : item.product.price;
    const basePrice = isManual ? null : item.product.base_price;

    const unitPrice = parsePrice(price);
    const subtotal = unitPrice * quantity;
    const hasNullBasePrice = !isManual && (!basePrice || basePrice === '');

    return (
        <div className="budget-item">
            <div className="budget-item__info">
                <ProductThumb
                    image={isManual ? null : item.product?.image}
                    name={name}
                />
                <div className="budget-item__detail">
                <span className="budget-item__name">
                    {name}
                    {isManual && (
                        <span className="budget-item__badge">Manual</span>
                    )}
                </span>
                <span className="budget-item__unit-price">
                    {isManual ? formatPrice(unitPrice) : price} c/u
                </span>
                {isAdmin && !isManual && (
                    <span
                        className="budget-item__cost"
                        title={
                            hasNullBasePrice
                                ? 'Precio base no disponible'
                                : 'Precio base (costo)'
                        }
                    >
                        💰 Costo:{' '}
                        {hasNullBasePrice ? (
                            <>
                                <span className="budget-item__cost-warning">$0</span>{' '}
                                ⚠️
                            </>
                        ) : (
                            basePrice
                        )}
                    </span>
                )}
                </div>
            </div>

            <div className="budget-item__actions">
                <div className="budget-item__qty-selector">
                    <button
                        type="button"
                        className="budget-item__qty-btn"
                        onClick={() => updateQuantity(item.uid, quantity - 1)}
                        aria-label={`Restar uno a ${name}`}
                    >
                        –
                    </button>
                    <span className="budget-item__qty-value">{quantity}</span>
                    <button
                        type="button"
                        className="budget-item__qty-btn"
                        onClick={() => updateQuantity(item.uid, quantity + 1)}
                        aria-label={`Sumar uno a ${name}`}
                    >
                        +
                    </button>
                </div>

                <span className="budget-item__subtotal">Subtotal: {formatPrice(subtotal)}</span>

                <button
                    type="button"
                    className="budget-item__remove"
                    onClick={() => removeItem(item.uid)}
                    aria-label={`Quitar ${name} del presupuesto`}
                    title="Eliminar producto"
                >
                    🗑️
                </button>
            </div>
        </div>
    );
};

export default BudgetItem;
