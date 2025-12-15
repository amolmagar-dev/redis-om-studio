import React from 'react';
import './Badge.css';

/**
 * Badge Component
 * 
 * @param {Object} props
 * @param {'success' | 'error' | 'warning' | 'info' | 'neutral'} props.variant - Badge color variant
 * @param {'default' | 'pill'} props.shape - Badge shape
 * @param {'sm' | 'md'} props.size - Badge size
 * @param {React.ReactNode} props.icon - Icon element
 * @param {React.ReactNode} props.children - Badge content
 * @param {string} props.className - Additional CSS classes
 */
const Badge = ({
  variant = 'neutral',
  shape = 'default',
  size = 'md',
  icon,
  children,
  className = ''
}) => {
  const classNames = [
    'badge',
    `badge--${variant}`,
    `badge--${shape}`,
    `badge--${size}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <span className={classNames}>
      {icon && <span className="badge__icon">{icon}</span>}
      {children && <span className="badge__text">{children}</span>}
    </span>
  );
};

/**
 * Status Dot Component - Small colored indicator
 */
export const StatusDot = ({ status = 'neutral', className = '' }) => {
  const classNames = [
    'status-dot',
    `status-dot--${status}`,
    className
  ].filter(Boolean).join(' ');

  return <span className={classNames} />;
};

export default Badge;

