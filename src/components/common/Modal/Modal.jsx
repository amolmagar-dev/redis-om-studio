import React, { useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import './Modal.css';

/**
 * Modal Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Modal open state
 * @param {function} props.onClose - Close handler
 * @param {string} props.title - Modal title
 * @param {React.ReactNode} props.children - Modal body content
 * @param {React.ReactNode} props.footer - Modal footer content
 * @param {'sm' | 'md' | 'lg' | 'xl'} props.size - Modal size
 * @param {boolean} props.showCloseButton - Show close button in header
 * @param {boolean} props.closeOnOverlayClick - Close on overlay click
 * @param {boolean} props.closeOnEsc - Close on Escape key
 * @param {string} props.className - Additional CSS classes
 */
const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  showCloseButton = true,
  closeOnOverlayClick = true,
  closeOnEsc = true,
  className = ''
}) => {
  // Handle Escape key
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape' && closeOnEsc && onClose) {
      onClose();
    }
  }, [closeOnEsc, onClose]);

  // Handle overlay click
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && closeOnOverlayClick && onClose) {
      onClose();
    }
  };

  // Add/remove event listeners and body scroll lock
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const modalClassNames = [
    'modal__content',
    `modal__content--${size}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className="modal__overlay" onClick={handleOverlayClick}>
      <div className={modalClassNames} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        {(title || showCloseButton) && (
          <div className="modal__header">
            {title && <h2 id="modal-title" className="modal__title">{title}</h2>}
            {showCloseButton && (
              <button
                type="button"
                className="modal__close"
                onClick={onClose}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            )}
          </div>
        )}
        
        <div className="modal__body">
          {children}
        </div>
        
        {footer && (
          <div className="modal__footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Modal Header (for custom headers)
 */
Modal.Header = ({ children, className = '' }) => (
  <div className={`modal__header ${className}`}>
    {children}
  </div>
);

/**
 * Modal Body (for custom body)
 */
Modal.Body = ({ children, className = '' }) => (
  <div className={`modal__body ${className}`}>
    {children}
  </div>
);

/**
 * Modal Footer (for custom footer)
 */
Modal.Footer = ({ children, className = '' }) => (
  <div className={`modal__footer ${className}`}>
    {children}
  </div>
);

export default Modal;

