import React, { useState, useEffect } from 'react';
import { X, Copy, Database, Activity, BarChart } from 'lucide-react';
import './EditConnectionModal.css';

const EditConnectionModal = ({ isOpen, onClose, connection, onSave, onTestConnection }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    port: '',
    username: '',
    password: '',
    timeout: ''
  });
  const [passwordChanged, setPasswordChanged] = useState(false);

  useEffect(() => {
    if (connection) {
      setFormData({
        name: connection.name || '',
        port: connection.port || '',
        username: connection.username || '',
        password: '', // Don't show actual password - leave empty
        timeout: connection.timeout || ''
      });
      setPasswordChanged(false);
    }
  }, [connection]);

  if (!isOpen || !connection) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Track if password field was changed
    if (name === 'password') {
      setPasswordChanged(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Build connection data for testing
    const testData = {
      host: connection.host,
      port: formData.port,
      username: formData.username || null,
      password: passwordChanged ? formData.password : undefined,
      connectionId: connection.id,
      skipPasswordIfEmpty: !passwordChanged
    };
    
    // First verify the connection works
    try {
      const testResult = await onTestConnection(testData, true);
      
      if (!testResult.success) {
        setIsLoading(false);
        return; // Toast will be shown by the parent
      }
    } catch (e) {
      setIsLoading(false);
      return;
    }
    
    // Connection verified, now save
    // Only include password in save data if it was changed
    const saveData = { 
      ...connection, 
      ...formData,
      // Don't send empty password if it wasn't changed
      password: passwordChanged ? formData.password : undefined,
      _passwordChanged: passwordChanged
    };
    
    await onSave(saveData);
    setIsLoading(false);
  };

  return (
    <div className="edit-modal-overlay">
      <div className="edit-modal-content">
        <div className="edit-modal-header">
          <h2>Edit Database</h2>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button className="clone-btn">
              <Copy size={16} />
              Clone Connection
            </button>
            <button onClick={onClose} className="close-btn">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="edit-modal-body">
          <div className="info-panel">
            <span className="info-label">Connection Type:</span>
            <span className="info-value">{connection.type || 'Standalone'}</span>
            
            <span className="info-label">Host:</span>
            <span className="info-value">{connection.host}</span>
            
            <span className="info-label">Capabilities:</span>
            <div className="info-value" style={{ display: 'flex', gap: '0.5rem' }}>
              <Database size={16} />
              <Activity size={16} />
              <BarChart size={16} />
            </div>
          </div>

          <div className="modal-tabs">
            <div 
              className={`modal-tab ${activeTab === 'general' ? 'active' : ''}`}
              onClick={() => setActiveTab('general')}
            >
              General
            </div>
            <div 
              className={`modal-tab ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              Security
            </div>
            <div 
              className={`modal-tab ${activeTab === 'formatters' ? 'active' : ''}`}
              onClick={() => setActiveTab('formatters')}
            >
              Decompression & Formatters
            </div>
          </div>

          {activeTab === 'general' && (
            <form id="edit-form" onSubmit={handleSubmit} className="edit-form">
              <div className="edit-form-group">
                <label>Database Alias*</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="edit-input"
                  required
                />
              </div>

              <div className="edit-form-group">
                <label>Port*</label>
                <input
                  type="text"
                  name="port"
                  value={formData.port}
                  onChange={handleChange}
                  className="edit-input"
                  required
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Should not exceed 65535.</span>
              </div>

              <div className="edit-form-row">
                <div className="edit-form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className="edit-input"
                  />
                </div>
                <div className="edit-form-group">
                  <label>Password {connection?.hasPassword && !passwordChanged && <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>(saved)</span>}</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="edit-input"
                    placeholder={connection?.hasPassword ? '••••••••' : 'Enter Password'}
                  />
                  {connection?.hasPassword && !passwordChanged && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Leave empty to keep existing password</span>
                  )}
                </div>
              </div>

              <div className="edit-form-group">
                <label>Timeout (s)</label>
                <input
                  type="number"
                  name="timeout"
                  value={formData.timeout}
                  onChange={handleChange}
                  className="edit-input"
                />
              </div>
            </form>
          )}
        </div>

        <div className="edit-modal-footer">
          <span 
            className="test-connection-link" 
            onClick={() => onTestConnection({ 
              host: connection.host,
              port: formData.port,
              username: formData.username,
              password: passwordChanged ? formData.password : undefined,
              connectionId: connection.id,
              skipPasswordIfEmpty: !passwordChanged
            })}
          >
            Test Connection
          </span>
          <div className="footer-actions">
            <button type="button" onClick={onClose} className="btn-secondary" disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" form="edit-form" className="btn-primary" disabled={isLoading}>
              {isLoading ? 'Verifying...' : 'Apply Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditConnectionModal;
