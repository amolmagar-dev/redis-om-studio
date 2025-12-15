import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';
import './Input.css';

/**
 * Input Component
 * 
 * @param {Object} props
 * @param {'text' | 'password' | 'email' | 'number' | 'search' | 'url'} props.type - Input type
 * @param {string} props.label - Label text
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.value - Input value
 * @param {function} props.onChange - Change handler
 * @param {string} props.error - Error message
 * @param {string} props.hint - Hint text
 * @param {boolean} props.required - Required field
 * @param {boolean} props.disabled - Disabled state
 * @param {React.ReactNode} props.leftIcon - Left icon element
 * @param {React.ReactNode} props.rightIcon - Right icon element
 * @param {boolean} props.clearable - Show clear button
 * @param {function} props.onClear - Clear handler
 * @param {string} props.className - Additional CSS classes
 */
const Input = forwardRef(({
  type = 'text',
  label,
  placeholder,
  value,
  onChange,
  error,
  hint,
  required = false,
  disabled = false,
  leftIcon,
  rightIcon,
  clearable = false,
  onClear,
  className = '',
  id,
  name,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || name || `input-${Math.random().toString(36).substr(2, 9)}`;
  
  const isPassword = type === 'password';
  const isSearch = type === 'search';
  const inputType = isPassword && showPassword ? 'text' : type;

  const hasLeftIcon = leftIcon || isSearch;
  const hasRightIcon = rightIcon || isPassword || (clearable && value);

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onChange) {
      onChange({ target: { value: '', name } });
    }
  };

  const wrapperClassNames = [
    'input-wrapper',
    error && 'input-wrapper--error',
    disabled && 'input-wrapper--disabled',
    className
  ].filter(Boolean).join(' ');

  const inputClassNames = [
    'input',
    hasLeftIcon && 'input--has-left-icon',
    hasRightIcon && 'input--has-right-icon'
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClassNames}>
      {label && (
        <label htmlFor={inputId} className={`input__label ${required ? 'input__label--required' : ''}`}>
          {label}
        </label>
      )}
      
      <div className="input__container">
        {hasLeftIcon && (
          <span className="input__icon input__icon--left">
            {isSearch ? <Search size={16} /> : leftIcon}
          </span>
        )}
        
        <input
          ref={ref}
          id={inputId}
          name={name}
          type={inputType}
          className={inputClassNames}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          {...props}
        />
        
        {hasRightIcon && (
          <span className="input__icon input__icon--right">
            {isPassword ? (
              <button
                type="button"
                className="input__toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            ) : clearable && value ? (
              <button
                type="button"
                className="input__clear"
                onClick={handleClear}
                tabIndex={-1}
              >
                <X size={16} />
              </button>
            ) : rightIcon}
          </span>
        )}
      </div>
      
      {error && <span className="input__error">{error}</span>}
      {hint && !error && <span className="input__hint">{hint}</span>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;

