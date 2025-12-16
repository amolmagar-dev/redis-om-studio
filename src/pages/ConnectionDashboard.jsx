import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Database, Cloud, Bell, HelpCircle, Settings, Github, 
  Search, MoreVertical, Plus, LayoutGrid, List, Edit2, Trash2,
  RefreshCw
} from 'lucide-react';
import { useConnectionContext } from '../context/ConnectionContext';
import ConnectionModal from '../components/ConnectionModal';
import EditConnectionModal from '../components/EditConnectionModal';
import ConnectionSettingsModal from '../components/ConnectionSettingsModal';
import Toast from '../components/Toast';
import './ConnectionDashboard.css';

const ConnectionDashboard = () => {
  const navigate = useNavigate();
  const {
    connections,
    isLoading,
    error,
    fetchConnections,
    addConnection,
    updateConnection,
    deleteConnection,
    testConnection
  } = useConnectionContext();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsInitialData, setSettingsInitialData] = useState(null);
  const [toast, setToast] = useState(null);
  
  // Context Menu State
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [editingConnection, setEditingConnection] = useState(null);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Show error toast if there's an error loading connections
  useEffect(() => {
    if (error) {
      setToast({ type: 'error', message: error });
    }
  }, [error]);

  const handleConnect = async (connectionData) => {
    try {
      const newConnection = await addConnection({
        name: connectionData.name || 'Untitled DB',
        host: connectionData.host || '127.0.0.1',
        port: connectionData.port || '6379',
        username: connectionData.username || null,
        password: connectionData.password || null,
        type: 'standalone'
      });
      
      setIsAddModalOpen(false);
      setIsSettingsModalOpen(false);
      setToast({ type: 'success', message: `Added ${newConnection.name}` });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to add connection' });
    }
  };

  const handleEditSave = async (updatedConnection) => {
    try {
      const updated = await updateConnection(updatedConnection.id, {
        name: updatedConnection.name,
        port: updatedConnection.port,
        username: updatedConnection.username,
        password: updatedConnection.password,
        _passwordChanged: updatedConnection._passwordChanged
      });
      
      setIsEditModalOpen(false);
      setEditingConnection(null);
      setToast({ type: 'success', message: `Updated ${updated.name}` });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to update connection' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteConnection(id);
      setActiveMenuId(null);
      setToast({ type: 'info', message: 'Connection removed' });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to delete connection' });
    }
  };

  const openEditModal = (connection) => {
    setEditingConnection(connection);
    setIsEditModalOpen(true);
    setActiveMenuId(null);
  };

  const toggleMenu = (id, e) => {
    e.stopPropagation();
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  const handleSettingsClick = (data) => {
    setSettingsInitialData(data);
    setIsAddModalOpen(false);
    setIsSettingsModalOpen(true);
  };

  const handleBackToUrl = () => {
    setIsSettingsModalOpen(false);
    setIsAddModalOpen(true);
  };

  const handleTestConnection = async (connectionData, silent = false) => {
    if (!silent) {
      setToast({ type: 'info', message: 'Testing connection...' });
    }
    
    const result = await testConnection(connectionData);
    
    if (result.success) {
      if (!silent) {
        setToast({ type: 'success', message: 'Connection successful!' });
      }
    } else {
      setToast({ type: 'error', message: result.message || 'Connection failed' });
    }
    
    return result;
  };

  const formatLastConnection = (dateString) => {
    if (!dateString) return 'Never';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
  };

  // Handle clicking on a database to open explorer
  // For now (mock UI phase), just navigate directly
  // Phase 2 will add actual Redis connection
  const handleDatabaseClick = (connection) => {
    setToast({ type: 'info', message: `Opening ${connection.name}...` });
    // Navigate to database explorer
    navigate(`/database/${connection.id}`);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-icon active" title="Databases">
          <Database size={24} strokeWidth={1.5} />
        </div>
        <div className="sidebar-icon" title="Cloud">
          <Cloud size={24} strokeWidth={1.5} />
        </div>
        <div className="sidebar-spacer"></div>
        <div className="sidebar-icon" title="Notifications">
          <Bell size={20} strokeWidth={1.5} />
        </div>
        <div className="sidebar-icon" title="Help">
          <HelpCircle size={20} strokeWidth={1.5} />
        </div>
        <div className="sidebar-icon" title="Settings">
          <Settings size={20} strokeWidth={1.5} />
        </div>
        <div className="sidebar-icon" title="Github">
          <Github size={20} strokeWidth={1.5} />
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="top-nav">
          <div className="nav-tabs">
            <div className="nav-tab active">Redis Databases</div>
            <div className="nav-tab">Redis Data Integration</div>
          </div>
          <div className="top-actions">
            <Cloud size={16} />
            <span>Cloud sign in</span>
          </div>
        </div>

        <div className="dashboard-view">
          <div className="action-bar">
            <button className="btn-primary" onClick={() => setIsAddModalOpen(true)}>
              <Plus size={16} />
              Add Redis database
            </button>
            <div className="right-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button 
                className="btn-icon" 
                onClick={fetchConnections}
                title="Refresh connections"
                style={{ color: 'var(--text-secondary)' }}
              >
                <RefreshCw size={16} className={isLoading ? 'spinning' : ''} />
              </button>
              <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                <LayoutGrid size={16} />
                <List size={16} color="var(--text-primary)" />
                <span style={{ fontSize: '0.875rem', marginLeft: '0.5rem' }}>Columns</span>
              </div>
              <div className="search-bar">
                <Search size={16} color="var(--text-secondary)" />
                <input type="text" placeholder="Database List Search" />
              </div>
            </div>
          </div>

          {isLoading && connections.length === 0 ? (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              padding: 'var(--space-12)',
              color: 'var(--text-secondary)'
            }}>
              <RefreshCw size={24} className="spinning" style={{ marginRight: 'var(--space-3)' }} />
              Loading connections...
            </div>
          ) : connections.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: 'var(--space-12)',
              color: 'var(--text-secondary)'
            }}>
              <Database size={48} strokeWidth={1} style={{ marginBottom: 'var(--space-4)', opacity: 0.5 }} />
              <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>No connections yet</h3>
              <p style={{ marginBottom: 'var(--space-6)' }}>Add your first Redis database connection to get started.</p>
              <button className="btn-primary" onClick={() => setIsAddModalOpen(true)}>
                <Plus size={16} />
                Add Redis database
              </button>
            </div>
          ) : (
            <table className="connections-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}><input type="checkbox" /></th>
                  <th>Database Alias</th>
                  <th>Host:Port</th>
                  <th>Connection Type</th>
                  <th>Capabilities</th>
                  <th>Last connection</th>
                  <th>Tags</th>
                  <th style={{ width: '40px' }}></th>
                </tr>
              </thead>
              <tbody>
                {connections.map(conn => (
                  <tr key={conn.id}>
                    <td><input type="checkbox" /></td>
                    <td>
                    <span 
                      className="db-alias" 
                      onClick={() => handleDatabaseClick(conn)}
                    >
                      {conn.name}
                    </span>
                  </td>
                    <td>{conn.host}:{conn.port}</td>
                    <td>{conn.type || 'Standalone'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Database size={14} />
                      </div>
                    </td>
                    <td>{formatLastConnection(conn.lastConnectionAt)}</td>
                    <td>
                      {conn.tags && conn.tags.length > 0 && (
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          {conn.tags.map((tag, i) => (
                            <span key={i} className="badge badge--neutral">{tag}</span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="kebab-menu-container">
                        <div className="kebab-menu" onClick={(e) => toggleMenu(conn.id, e)}>
                          <MoreVertical size={16} />
                        </div>
                        {activeMenuId === conn.id && (
                          <div className="context-menu" ref={menuRef}>
                            <div className="context-menu-item" onClick={() => openEditModal(conn)}>
                              <Edit2 size={14} />
                              Edit database
                            </div>
                            <div className="context-menu-item delete" onClick={() => handleDelete(conn.id)}>
                              <Trash2 size={14} />
                              Remove database
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ConnectionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onConnect={handleConnect}
        onSettingsClick={handleSettingsClick}
        onTestConnection={handleTestConnection}
      />

      <ConnectionSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        onBack={handleBackToUrl}
        onConnect={handleConnect}
        initialData={settingsInitialData}
        onTestConnection={handleTestConnection}
      />

      <EditConnectionModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        connection={editingConnection}
        onSave={handleEditSave}
        onTestConnection={handleTestConnection}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spinning {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default ConnectionDashboard;
