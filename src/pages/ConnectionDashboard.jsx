import React, { useState, useEffect, useRef } from 'react';
import { 
  Database, Cloud, Bell, HelpCircle, Settings, Github, 
  Search, MoreVertical, Plus, LayoutGrid, List, Edit2, Trash2 
} from 'lucide-react';
import ConnectionModal from '../components/ConnectionModal';
import EditConnectionModal from '../components/EditConnectionModal';
import ConnectionSettingsModal from '../components/ConnectionSettingsModal';
import Toast from '../components/Toast';
import './ConnectionDashboard.css';

const ConnectionDashboard = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsInitialData, setSettingsInitialData] = useState(null);

  const [connections, setConnections] = useState([
    { id: 1, name: 'local redis', host: '0.0.0.0', port: '6379', type: 'Standalone', lastConnection: '2 months ago', username: 'sshuser', password: 'password123' },
    { id: 2, name: 'dev-db', host: '34.93.107.165', port: '6379', type: 'Standalone', lastConnection: '8 months ago', username: 'admin', password: 'securepass' }
  ]);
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

  const handleConnect = (connectionData) => {
    const newConnection = {
      id: Date.now(),
      name: connectionData.name || 'Untitled DB',
      host: connectionData.host || 'localhost',
      port: connectionData.port || '6379',
      type: 'Standalone',
      lastConnection: 'Just now',
      ...connectionData
    };
    setConnections([...connections, newConnection]);
    setIsAddModalOpen(false);
    setIsSettingsModalOpen(false);
    setToast({ type: 'success', message: `Added ${newConnection.name}` });
  };

  const handleEditSave = (updatedConnection) => {
    setConnections(connections.map(c => c.id === updatedConnection.id ? updatedConnection : c));
    setIsEditModalOpen(false);
    setEditingConnection(null);
    setToast({ type: 'success', message: `Updated ${updatedConnection.name}` });
  };

  const handleDelete = (id) => {
    setConnections(connections.filter(c => c.id !== id));
    setActiveMenuId(null);
    setToast({ type: 'info', message: 'Connection removed' });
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

  const handleTestConnection = async (connectionData) => {
    setToast({ type: 'info', message: 'Testing connection...' });
    try {
      const response = await fetch('/api/test-connection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          host: connectionData.host || '127.0.0.1',
          port: connectionData.port || '6379',
          username: connectionData.username,
          password: connectionData.password
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setToast({ type: 'success', message: 'Connection successful!' });
      } else {
        setToast({ type: 'error', message: result.message });
      }
    } catch (error) {
      setToast({ type: 'error', message: 'Failed to test connection' });
    }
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
                  <td><span className="db-alias">{conn.name}</span></td>
                  <td>{conn.host}:{conn.port}</td>
                  <td>{conn.type}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Database size={14} />
                    </div>
                  </td>
                  <td>{conn.lastConnection}</td>
                  <td></td>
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
    </div>
  );
};

export default ConnectionDashboard;
