import React from 'react';
import { Database, Search, FileX, Inbox } from 'lucide-react';
import './EmptyState.css';

/**
 * EmptyState Component - Display when no data is available
 * 
 * @param {Object} props
 * @param {'no-data' | 'no-results' | 'error' | 'custom'} props.type - Empty state type
 * @param {string} props.title - Title text
 * @param {string} props.description - Description text
 * @param {React.ReactNode} props.icon - Custom icon
 * @param {React.ReactNode} props.action - Action button/element
 * @param {string} props.className - Additional CSS classes
 */
const EmptyState = ({
  type = 'no-data',
  title,
  description,
  icon,
  action,
  className = ''
}) => {
  const getDefaultContent = () => {
    switch (type) {
      case 'no-data':
        return {
          icon: <Inbox size={48} strokeWidth={1} />,
          title: 'No data yet',
          description: 'Get started by adding your first item.'
        };
      case 'no-results':
        return {
          icon: <Search size={48} strokeWidth={1} />,
          title: 'No results found',
          description: 'Try adjusting your search or filter criteria.'
        };
      case 'error':
        return {
          icon: <FileX size={48} strokeWidth={1} />,
          title: 'Something went wrong',
          description: 'We encountered an error. Please try again.'
        };
      case 'no-connection':
        return {
          icon: <Database size={48} strokeWidth={1} />,
          title: 'No connections',
          description: 'Add a Redis database connection to get started.'
        };
      default:
        return {
          icon: <Inbox size={48} strokeWidth={1} />,
          title: 'Empty',
          description: ''
        };
    }
  };

  const defaults = getDefaultContent();

  return (
    <div className={`empty-state ${className}`}>
      <div className="empty-state__icon">
        {icon || defaults.icon}
      </div>
      <h3 className="empty-state__title">
        {title || defaults.title}
      </h3>
      {(description || defaults.description) && (
        <p className="empty-state__description">
          {description || defaults.description}
        </p>
      )}
      {action && (
        <div className="empty-state__action">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;

