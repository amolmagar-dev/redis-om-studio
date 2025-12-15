import React from 'react';
import './Loader.css';

/**
 * Loader Component - Spinner and skeleton loading states
 * 
 * @param {Object} props
 * @param {'spinner' | 'skeleton'} props.type - Loader type
 * @param {'sm' | 'md' | 'lg'} props.size - Loader size
 * @param {string} props.className - Additional CSS classes
 */
const Loader = ({
  type = 'spinner',
  size = 'md',
  className = ''
}) => {
  if (type === 'skeleton') {
    return <Skeleton size={size} className={className} />;
  }

  const classNames = [
    'loader-spinner',
    `loader-spinner--${size}`,
    className
  ].filter(Boolean).join(' ');

  return <div className={classNames} />;
};

/**
 * Skeleton Component - Placeholder loading animation
 */
export const Skeleton = ({ 
  width, 
  height, 
  size = 'md',
  variant = 'text',
  className = '' 
}) => {
  const classNames = [
    'skeleton',
    `skeleton--${variant}`,
    `skeleton--${size}`,
    className
  ].filter(Boolean).join(' ');

  const style = {
    ...(width && { width }),
    ...(height && { height })
  };

  return <div className={classNames} style={style} />;
};

/**
 * SkeletonText - Multiple lines of skeleton text
 */
export const SkeletonText = ({ lines = 3, className = '' }) => {
  return (
    <div className={`skeleton-text ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton 
          key={i} 
          variant="text" 
          width={i === lines - 1 ? '60%' : '100%'} 
        />
      ))}
    </div>
  );
};

/**
 * PageLoader - Full page loading state
 */
export const PageLoader = ({ message = 'Loading...' }) => {
  return (
    <div className="page-loader">
      <Loader size="lg" />
      <span className="page-loader__message">{message}</span>
    </div>
  );
};

export default Loader;

