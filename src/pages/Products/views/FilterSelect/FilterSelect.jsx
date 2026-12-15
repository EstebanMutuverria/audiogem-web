/**
 * FilterSelect.jsx
 * Dropdown de filtro reutilizable para el catálogo: botón con el valor
 * actual y panel de opciones con conteos. Con `searchable` habilita un
 * input para filtrar las opciones por texto. Cierra con click afuera o Escape.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { FiCheck, FiChevronDown } from 'react-icons/fi';
import './FilterSelect.css';

// Minúsculas y sin diacríticos: "estereo" encuentra "Estéreos" y "jbl" a "JBL".
const normalizeText = (text) =>
    text
        .toLocaleLowerCase('es')
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '');

/**
 * @param {Object} props
 * @param {string} props.id - Id base para accesibilidad.
 * @param {string} props.label - Etiqueta visible del filtro.
 * @param {string} props.value - Valor seleccionado (`value` de una opción).
 * @param {(value: string) => void} props.onChange - Se invoca al elegir una opción.
 * @param {Array<{ value: string, label: string, count?: number }>} props.options - Opciones a mostrar.
 * @param {boolean} [props.searchable=false] - Habilita el input de búsqueda dentro del panel.
 * @param {string} [props.searchPlaceholder='Buscar...'] - Placeholder del input de búsqueda.
 */
const FilterSelect = ({
    id,
    label,
    value,
    onChange,
    options,
    searchable = false,
    searchPlaceholder = 'Buscar...',
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const containerRef = useRef(null);
    const buttonRef = useRef(null);
    const searchRef = useRef(null);
    const optionRefs = useRef([]);

    const selected = options.find((option) => option.value === value);

    // Opciones visibles: con búsqueda activa se filtra por label.
    const filteredOptions = useMemo(() => {
        const normalizedQuery = normalizeText(query.trim());
        if (!searchable || !normalizedQuery) return options;
        return options.filter((option) => normalizeText(option.label).includes(normalizedQuery));
    }, [options, query, searchable]);

    // Al escribir, el cursor de teclado vuelve a la primera opción.
    const handleSearchChange = (event) => {
        setQuery(event.target.value);
        setActiveIndex(0);
    };

    // Autofocus del input al abrir: se puede tipear sin un click extra.
    useEffect(() => {
        if (isOpen && searchable) {
            searchRef.current?.focus();
        }
    }, [isOpen, searchable]);

    // Mantiene visible la opción activa mientras se navega con flechas.
    useEffect(() => {
        if (!isOpen) return;
        optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
    }, [activeIndex, isOpen]);

    // Cierra el panel al hacer click o tocar fuera del dropdown.
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
                setQuery('');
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
                setQuery('');
                buttonRef.current?.focus();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    const closePanel = () => {
        setIsOpen(false);
        setQuery('');
    };

    const handleToggle = () => {
        if (isOpen) {
            closePanel();
            return;
        }
        // Al abrir, el cursor de teclado arranca en la opción seleccionada.
        const selectedIndex = options.findIndex((option) => option.value === value);
        setQuery('');
        setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
        setIsOpen(true);
    };

    const handleSelect = (optionValue) => {
        onChange(optionValue);
        closePanel();
    };

    // Flechas y Enter sobre el input de búsqueda o el botón disparador.
    // Sobre una opción enfocada no se maneja: el click nativo del botón selecciona.
    const handleNavigationKeyDown = (event) => {
        if (!isOpen) return;

        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            if (!filteredOptions.length) return;
            event.preventDefault();
            setActiveIndex((index) => {
                const nextIndex = event.key === 'ArrowDown' ? index + 1 : index - 1;
                if (nextIndex < 0) return filteredOptions.length - 1;
                if (nextIndex >= filteredOptions.length) return 0;
                return nextIndex;
            });
            return;
        }

        if (event.key === 'Enter') {
            const activeOption = filteredOptions[activeIndex] ?? filteredOptions[0];
            if (!activeOption) return;
            event.preventDefault();
            handleSelect(activeOption.value);
        }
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
                onClick={handleToggle}
                onKeyDown={handleNavigationKeyDown}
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
                <div className="filter-select__panel">
                    {searchable && (
                        <div className="filter-select__search">
                            <input
                                ref={searchRef}
                                id={`${id}-search`}
                                type="search"
                                className="filter-select__search-input"
                                placeholder={searchPlaceholder}
                                value={query}
                                onChange={handleSearchChange}
                                onKeyDown={handleNavigationKeyDown}
                                role="combobox"
                                aria-label={`Buscar en ${label.toLocaleLowerCase('es')}`}
                                aria-expanded={isOpen}
                                aria-controls={`${id}-listbox`}
                                aria-autocomplete="list"
                                aria-activedescendant={
                                    filteredOptions[activeIndex] ? `${id}-option-${activeIndex}` : undefined
                                }
                                autoComplete="off"
                                spellCheck="false"
                            />
                        </div>
                    )}
                    <ul
                        id={`${id}-listbox`}
                        className="filter-select__list"
                        role="listbox"
                        aria-label={label}
                    >
                        {filteredOptions.map((option, index) => {
                            const isSelected = option.value === value;
                            const isActive = index === activeIndex;
                            return (
                                <li key={option.value} role="presentation">
                                    <button
                                        id={`${id}-option-${index}`}
                                        ref={(node) => {
                                            optionRefs.current[index] = node;
                                        }}
                                        type="button"
                                        role="option"
                                        aria-selected={isSelected}
                                        className={`filter-select__option${isSelected ? ' filter-select__option--selected' : ''}${isActive ? ' filter-select__option--active' : ''}`}
                                        onMouseEnter={() => setActiveIndex(index)}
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
                    {filteredOptions.length === 0 && (
                        <p className="filter-select__empty">No hay coincidencias.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default FilterSelect;
