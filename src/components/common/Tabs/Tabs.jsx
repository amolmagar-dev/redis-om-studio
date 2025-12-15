import React, { useState } from 'react';
import './Tabs.css';

/**
 * Tabs Component
 * 
 * @param {Object} props
 * @param {Array<{id: string, label: string, icon?: React.ReactNode}>} props.tabs - Tab definitions
 * @param {string} props.activeTab - Active tab id
 * @param {function} props.onChange - Tab change handler
 * @param {'default' | 'pills' | 'underline'} props.variant - Tab style variant
 * @param {string} props.className - Additional CSS classes
 */
const Tabs = ({
  tabs = [],
  activeTab,
  onChange,
  variant = 'default',
  className = ''
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState(tabs[0]?.id);
  
  const currentTab = activeTab !== undefined ? activeTab : internalActiveTab;

  const handleTabClick = (tabId) => {
    if (onChange) {
      onChange(tabId);
    } else {
      setInternalActiveTab(tabId);
    }
  };

  const classNames = [
    'tabs',
    `tabs--${variant}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={classNames} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`tabs__tab ${currentTab === tab.id ? 'tabs__tab--active' : ''}`}
          onClick={() => handleTabClick(tab.id)}
          role="tab"
          aria-selected={currentTab === tab.id}
          aria-controls={`tabpanel-${tab.id}`}
        >
          {tab.icon && <span className="tabs__icon">{tab.icon}</span>}
          <span className="tabs__label">{tab.label}</span>
          {tab.badge && <span className="tabs__badge">{tab.badge}</span>}
        </button>
      ))}
    </div>
  );
};

/**
 * TabPanel Component - Container for tab content
 */
export const TabPanel = ({ id, activeTab, children, className = '' }) => {
  if (activeTab !== id) return null;

  return (
    <div
      id={`tabpanel-${id}`}
      className={`tab-panel ${className}`}
      role="tabpanel"
      aria-labelledby={id}
    >
      {children}
    </div>
  );
};

export default Tabs;

