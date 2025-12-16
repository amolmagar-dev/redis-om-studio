import React, { useState, useEffect } from 'react';
import { X, ArrowLeft, Info } from 'lucide-react';
import './ConnectionSettingsModal.css';

const ConnectionSettingsModal = ({ isOpen, onClose, onBack, onConnect, initialData, onTestConnection }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    host: '127.0.0.1',
    port: '6379',
    username: '',
    password: '',
    timeout: '30',
    logicalDb: false,
    forceStandalone: false,
    useTls: false,
    useSsh: false,
    autoDecompression: false,
    keyFormat: 'Unicode'
  });

  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        ...initialData,
        name: initialData.name || `${initialData.host || '127.0.0.1'}:${initialData.port || '6379'}`
      }));
    }
  }, [initialData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    
    // First verify the connection works
    try {
      const testResult = await onTestConnection(formData, true); // silent mode
      
      if (!testResult.success) {
        setIsLoading(false);
        return; // Toast will be shown by the parent
      }
    } catch (e) {
      setIsLoading(false);
      return;
    }
    
    // Connection verified, now save
    await onConnect(formData);
    setIsLoading(false);
  };

  return (
    <div className="settings-modal-overlay">
      <div className="settings-modal-content">
        <div className="settings-modal-header">
          <div className="header-left">
            <div className="back-btn" onClick={onBack}>
              <ArrowLeft size={20} />
            </div>
            <h2>Connection Settings</h2>
          </div>
          <button onClick={onClose} className="close-btn">
            <X size={20} />
          </button>
        </div>

        <div className="settings-modal-body">
          <div className="settings-tabs">
            <div 
              className={`settings-tab ${activeTab === 'general' ? 'active' : ''}`}
              onClick={() => setActiveTab('general')}
            >
              General
            </div>
            <div 
              className={`settings-tab ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              Security
            </div>
            <div 
              className={`settings-tab ${activeTab === 'decompression' ? 'active' : ''}`}
              onClick={() => setActiveTab('decompression')}
            >
              Decompression & Formatters
            </div>
          </div>

          {activeTab === 'general' && (
            <div className="settings-form">
              <div className="form-group">
                <label>Database Alias*</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="settings-input"
                />
              </div>

              <div className="form-row">
                <div className="form-group" style={{ flex: 2 }}>
                  <label>Host*</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      name="host"
                      value={formData.host}
                      onChange={handleChange}
                      className="settings-input"
                    />
                    <Info size={16} className="info-icon" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Port*</label>
                  <input
                    type="text"
                    name="port"
                    value={formData.port}
                    onChange={handleChange}
                    className="settings-input"
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Should not exceed 65535.</span>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className="settings-input"
                    placeholder="default"
                  />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="settings-input"
                    placeholder="Enter Password"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Timeout (s)</label>
                <input
                  type="number"
                  name="timeout"
                  value={formData.timeout}
                  onChange={handleChange}
                  className="settings-input"
                />
              </div>

              <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="logicalDb"
                    name="logicalDb"
                    checked={formData.logicalDb}
                    onChange={handleChange}
                  />
                  <label htmlFor="logicalDb">Select Logical Database</label>
                </div>

                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="forceStandalone"
                    name="forceStandalone"
                    checked={formData.forceStandalone}
                    onChange={handleChange}
                  />
                  <label htmlFor="forceStandalone">Force Standalone Connection</label>
                  <Info size={14} className="info-icon" />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="settings-form">
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="useTls"
                  name="useTls"
                  checked={formData.useTls}
                  onChange={handleChange}
                />
                <label htmlFor="useTls">Use TLS</label>
              </div>

              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="useSsh"
                  name="useSsh"
                  checked={formData.useSsh}
                  onChange={handleChange}
                />
                <label htmlFor="useSsh">Use SSH Tunnel</label>
              </div>
            </div>
          )}

          {activeTab === 'decompression' && (
            <div className="settings-form">
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="autoDecompression"
                  name="autoDecompression"
                  checked={formData.autoDecompression}
                  onChange={handleChange}
                />
                <label htmlFor="autoDecompression">Enable Automatic Data Decompression</label>
              </div>

              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label style={{ color: 'var(--brand-red)' }}>Key name format</label>
                <select
                  name="keyFormat"
                  value={formData.keyFormat}
                  onChange={handleChange}
                  className="select-input"
                >
                  <option value="Unicode">Unicode</option>
                  <option value="HEX">HEX</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="settings-modal-footer">
          <span className="test-connection-link" onClick={() => onTestConnection(formData)}>Test Connection</span>
          <div className="footer-actions">
            <button onClick={onClose} className="btn-secondary" disabled={isLoading}>
              Cancel
            </button>
            <button onClick={handleSubmit} className="btn-primary" disabled={isLoading}>
              {isLoading ? 'Verifying...' : 'Add Redis Database'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectionSettingsModal;
