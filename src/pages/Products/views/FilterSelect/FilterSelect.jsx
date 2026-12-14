/**
 * FilterSelect.jsx
 * Dropdown de filtro reutilizable para el catálogo: botón con el valor
 * actual y panel de opciones con conteos. Cierra con click afuera o Escape.
 */

import { useEffect, useRef, useState } from 'react';
import { FiCheck, FiChevronDown } from 'react-icons/fi';
import './FilterSelect.css';

/**
 * @param {Object} props
 * @param {string} props.id - Id base para accesibilidad.
 * @param {string} props.label - Etiqueta visible del filtro.
 * @param {string} props.value - Valor seleccionado (`value` de una opción).
 * @param {(value: string) => void} props.onChange - Se invoca al elegir una opción.
 * @param {Array<{ value: string, label: string, count?: number }>} props.options - Opciones a mostrar.
 */
const FilterSelect = ({ id, label, value, onChange, options }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    const buttonRef = useRef(null);

    const selected = options.find((option) => option.value === value);

    // Cierra el panel al hacer click o tocar fuera del dropdown.
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('pointerdown', handleClickOutside);
        return () => document.removeEventListener('pointerdown', handleClickOutside);
    }, []);

    // Escape cierra el panel y devuelve el foco al botón.
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
                buttonRef.current?.focus();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    const handleSelect = (optionValue) => {
        onChange(optionValue);
        setIsOpen(false);
    };

    return (
        <div className="filter-select" ref={containerRef}>
            <span id={`${id}-label`} className="filter-select__label">
                {label}
            </span>
            <button
                id={`${id}-button`}
                ref={buttonRef}
                type="button"
                className="filter-select__button"
                aria-haspopup="true"
                aria-expanded={isOpen}
                aria-labelledby={`${id}-label ${id}-value`}
                onClick={() => setIsOpen((open) => !open)}
            >
                <span id={`${id}-value`} className="filter-select__value">
                    {selected?.label ?? ''}
                </span>
                <FiChevronDown
                    className={`filter-select__chevron${isOpen ? ' filter-select__chevron--open' : ''}`}
                    aria-hidden="true"
                />
            </button>
            {isOpen && (
                <ul className="filter-select__panel">
                    {options.map((option) => {
                        const isSelected = option.value === value;
                        return (
                            <li key={option.value}>
                                <button
                                    type="button"
                                    className={`filter-select__option${isSelected ? ' filter-select__option--selected' : ''}`}
                                    aria-current={isSelected || undefined}
                                    onClick={() => handleSelect(option.value)}
                                >
                                    <span className="filter-select__option-label">
                                        {option.label}
                                    </span>
                                    {typeof option.count === 'number' && (
                                        <span className="filter-select__count">
                                            {option.count}
                                        </span>
                                    )}
                                    {isSelected && (
                                        <FiCheck
                                            className="filter-select__check"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default FilterSelect;
