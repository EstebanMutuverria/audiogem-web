/**
 * BudgetSummary.jsx
 * Resumen del presupuesto: total de venta, total base, ganancia en tiempo
 * real, estado vacío y control de descarga. El control de descarga está
 * deshabilitado cuando el presupuesto está vacío (spec R6) y queda cableado
 * a una callback provista por el orquestador (WU4).
 */

import { formatPrice } from '../../../../utils/price';
import Button from '../../../../components/ui/Button';
import './BudgetSummary.css';

/**
 * @param {Object} props
 * @param {number} props.budgetTotal - Total del presupuesto en dominio numérico.
 * @param {number} props.totalBasePrice - Total base (costo) en dominio numérico.
 * @param {number} props.profit - Ganancia estimada (venta - base).
 * @param {boolean} props.isEmpty - true si el presupuesto no tiene line items.
 * @param {() => void} props.onDownload - Callback de descarga (cableada en el orquestador).
 */
const BudgetSummary = ({
    budgetTotal,
    totalBasePrice,
    profit,
    isEmpty,
    onDownload,
}) => {
    return (
        <div className="budget-summary">
            <div className="budget-summary__total-row">
                <span>Total del presupuesto:</span>
                <span className="budget-summary__total-amount">{formatPrice(budgetTotal)}</span>
            </div>

            <div className="budget-summary__row">
                <span>Total base:</span>
                <span className="budget-summary__amount budget-summary__amount--base">
                    {formatPrice(totalBasePrice)}
                </span>
            </div>

            <div className="budget-summary__row">
                <span>Ganancia:</span>
                <span className="budget-summary__amount budget-summary__amount--profit">
                    {formatPrice(profit)}
                </span>
            </div>

            {isEmpty && (
                <p className="budget-summary__empty">
                    Todavía no agregaste productos al presupuesto. Agregá al menos un artículo
                    para poder generar la descarga en PDF.
                </p>
            )}

            <Button
                variant="primary"
                className="budget-summary__download-btn"
                onClick={onDownload}
                disabled={isEmpty}
            >
                Crear presupuesto
            </Button>
        </div>
    );
};

export default BudgetSummary;
