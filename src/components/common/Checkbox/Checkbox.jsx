import React from 'react';
import { Check, Minus } from 'lucide-react';
import './Checkbox.css';

/**
 * Checkbox Component
 * 
 * @param {Object} props
 * @param {string} props.label - Label text
 * @param {boolean} props.checked - Checked state
 * @param {function} props.onChange - Change handler
 * @param {boolean} props.indeterminate - Indeterminate state (for "select all")
 * @param {boolean} props.disabled - Disabled state
 * @param {string} props.className - Additional CSS classes
 * @param {string} props.name - Input name
 * @param {string} props.id - Input id
 */
const Checkbox = ({
  label,
  checked = false,
  onChange,
  indeterminate = false,
  disabled = false,
  className = '',
  name,
  id
}) => {
  const checkboxId = id || name || `checkbox-${Math.random().toString(36).substr(2, 9)}`;

  const handleChange = (e) => {
    if (onChange && !disabled) {
      onChange(e.target.checked, e);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (onChange && !disabled) {
        onChange(!checked, e);
      }
    }
  };

  const wrapperClassNames = [
    'checkbox-wrapper',
    disabled && 'checkbox-wrapper--disabled',
    className
  ].filter(Boolean).join(' ');

  const boxClassNames = [
    'checkbox__box',
    checked && 'checkbox__box--checked',
    indeterminate && 'checkbox__box--indeterminate'
  ].filter(Boolean).join(' ');

  return (
    <label className={wrapperClassNames} htmlFor={checkboxId}>
      <input
        type="checkbox"
        id={checkboxId}
        name={name}
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
        className="checkbox__input"
        aria-checked={indeterminate ? 'mixed' : checked}
      />
      <span 
        className={boxClassNames}
        onKeyDown={handleKeyDown}
        tabIndex={disabled ? -1 : 0}
        role="checkbox"
        aria-checked={indeterminate ? 'mixed' : checked}
      >
        {checked && !indeterminate && <Check size={12} strokeWidth={3} />}
        {indeterminate && <Minus size={12} strokeWidth={3} />}
      </span>
      {label && <span className="checkbox__label">{label}</span>}
    </label>
  );
};

export default Checkbox;

