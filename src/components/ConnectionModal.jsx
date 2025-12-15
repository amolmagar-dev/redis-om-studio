import React, { useState } from 'react';
import { X, Cloud, Shield, Server, Upload } from 'lucide-react';
import './ConnectionModal.css';

const ConnectionModal = ({ isOpen, onClose, onConnect, onSettingsClick, onTestConnection }) => {
  const [url, setUrl] = useState('redis://default@127.0.0.1:6379');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setIsLoading(true);
    // Parse URL for display
    let host = '127.0.0.1';
    let port = '6379';
    try {
      const match = url.match(/@([^:]+):(\d+)/);
      if (match) {
        host = match[1];
        port = match[2];
      }
    } catch (e) {}

    await new Promise(resolve => setTimeout(resolve, 800));
    onConnect({ name: 'New Database', host, port });
    setIsLoading(false);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Add Database</h2>
          <button onClick={onClose} className="close-btn">
            <X size={20} />
          </button>
        </div>
        
        <div className="modal-body">
          <div className="url-input-section">
            <label>Connection URL ⓘ</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="url-input"
              placeholder="redis://user:password@host:port"
            />
          </div>

          <div className="form-actions">
            <button 
              className="test-connection"
              onClick={() => {
                // Parse URL to get details for testing
                let host = '127.0.0.1';
                let port = '6379';
                let username = '';
                let password = '';
                try {
                  let cleanUrl = url.replace('redis://', '');
                  if (cleanUrl.includes('@')) {
                    const [auth, address] = cleanUrl.split('@');
                    if (auth.includes(':')) {
                      [username, password] = auth.split(':');
                    } else {
                      password = auth;
                    }
                    cleanUrl = address;
                  }
                  if (cleanUrl.includes(':')) {
                    [host, port] = cleanUrl.split(':');
                  } else {
                    host = cleanUrl;
                  }
                } catch (e) {}
                onTestConnection({ host, port, username, password });
              }}
            >
              Test Connection
            </button>
            <div className="action-buttons">
              <button 
                className="btn-secondary"
                onClick={() => {
                  // Simple parsing logic to extract host/port/auth from URL
                  let host = '127.0.0.1';
                  let port = '6379';
                  let username = '';
                  let password = '';
                  
                  try {
                    // Remove redis:// prefix
                    let cleanUrl = url.replace('redis://', '');
                    
                    // Check for auth
                    if (cleanUrl.includes('@')) {
                      const [auth, address] = cleanUrl.split('@');
                      if (auth.includes(':')) {
                        [username, password] = auth.split(':');
                      } else {
                        password = auth; // Assume just password if no colon
                      }
                      cleanUrl = address;
                    }
                    
                    // Check for port
                    if (cleanUrl.includes(':')) {
                      [host, port] = cleanUrl.split(':');
                    } else {
                      host = cleanUrl;
                    }
                  } catch (e) {
                    console.error("Error parsing URL", e);
                  }
                  
                  onSettingsClick({ host, port, username, password });
                }}
              >
                Connection Settings
              </button>
              <button className="btn-primary" onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? 'Adding...' : 'Add Database'}
              </button>
            </div>
          </div>

          <div className="separator">Or</div>

          <div className="cloud-section">
            <h3>Get started with Redis Cloud account</h3>
            <div className="option-cards">
              <div className="option-card">
                <Cloud size={24} />
                <span>Add databases</span>
              </div>
              <div className="option-card">
                <Cloud size={24} />
                <span>New database</span>
              </div>
            </div>
          </div>

          <div className="more-options">
            <h3>More connectivity options</h3>
            <div className="option-cards">
              <div className="option-card">
                <Shield size={20} />
                <span>Redis Sentinel</span>
              </div>
              <div className="option-card">
                <Server size={20} />
                <span>Redis Software</span>
              </div>
              <div className="option-card">
                <Upload size={20} />
                <span>Import from file</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectionModal;
