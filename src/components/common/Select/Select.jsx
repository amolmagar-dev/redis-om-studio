import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import './Select.css';

/**
 * Select Component
 * 
 * @param {Object} props
 * @param {string} props.label - Label text
 * @param {string} props.value - Selected value
 * @param {function} props.onChange - Change handler (receives value)
 * @param {Array<{value: string, label: string}>} props.options - Options array
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.error - Error message
 * @param {string} props.hint - Hint text
 * @param {boolean} props.required - Required field
 * @param {boolean} props.disabled - Disabled state
 * @param {string} props.className - Additional CSS classes
 */
const Select = ({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  error,
  hint,
  required = false,
  disabled = false,
  className = '',
  name,
  id
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef(null);
  const selectId = id || name || `select-${Math.random().toString(36).substr(2, 9)}`;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (selectRef.current && !selectRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (disabled) return;

    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        setIsOpen(!isOpen);
        break;
      case 'Escape':
        setIsOpen(false);
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else {
          const currentIndex = options.findIndex(opt => opt.value === value);
          const nextIndex = Math.min(currentIndex + 1, options.length - 1);
          onChange(options[nextIndex].value);
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (isOpen) {
          const currentIndex = options.findIndex(opt => opt.value === value);
          const prevIndex = Math.max(currentIndex - 1, 0);
          onChange(options[prevIndex].value);
        }
        break;
      default:
        break;
    }
  };

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const selectedOption = options.find(opt => opt.value === value);

  const wrapperClassNames = [
    'select-wrapper',
    error && 'select-wrapper--error',
    disabled && 'select-wrapper--disabled',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClassNames} ref={selectRef}>
      {label && (
        <label htmlFor={selectId} className={`select__label ${required ? 'select__label--required' : ''}`}>
          {label}
        </label>
      )}
      
      <div
        id={selectId}
        className={`select__trigger ${isOpen ? 'select__trigger--open' : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        tabIndex={disabled ? -1 : 0}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-disabled={disabled}
      >
        <span className={`select__value ${!selectedOption ? 'select__value--placeholder' : ''}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown 
          size={16} 
          className={`select__icon ${isOpen ? 'select__icon--rotated' : ''}`} 
        />
      </div>

      {isOpen && (
        <div className="select__dropdown" role="listbox">
          {options.map((option) => (
            <div
              key={option.value}
              className={`select__option ${option.value === value ? 'select__option--selected' : ''}`}
              onClick={() => handleSelect(option.value)}
              role="option"
              aria-selected={option.value === value}
            >
              <span className="select__option-label">{option.label}</span>
              {option.value === value && <Check size={14} className="select__check" />}
            </div>
          ))}
          {options.length === 0 && (
            <div className="select__empty">No options available</div>
          )}
        </div>
      )}

      {error && <span className="select__error">{error}</span>}
      {hint && !error && <span className="select__hint">{hint}</span>}
    </div>
  );
};

export default Select;

