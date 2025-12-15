/**
 * useConnections Hook
 * 
 * Custom React hook for managing connections state.
 * Provides loading states, error handling, and CRUD operations.
 */

import { useState, useEffect, useCallback } from 'react';
import * as connectionService from '../services/connectionService';

export function useConnections() {
  const [connections, setConnections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetch all connections from the API
   */
  const fetchConnections = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await connectionService.getConnections();
      setConnections(data);
    } catch (err) {
      console.error('Failed to fetch connections:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Add a new connection
   */
  const addConnection = useCallback(async (connectionData) => {
    try {
      const newConnection = await connectionService.createConnection(connectionData);
      setConnections(prev => [...prev, newConnection]);
      return newConnection;
    } catch (err) {
      console.error('Failed to create connection:', err);
      throw err;
    }
  }, []);

  /**
   * Update an existing connection
   */
  const updateConnection = useCallback(async (id, connectionData) => {
    try {
      const updated = await connectionService.updateConnection(id, connectionData);
      setConnections(prev => 
        prev.map(conn => conn.id === id ? updated : conn)
      );
      return updated;
    } catch (err) {
      console.error('Failed to update connection:', err);
      throw err;
    }
  }, []);

  /**
   * Delete a connection
   */
  const deleteConnection = useCallback(async (id) => {
    try {
      await connectionService.deleteConnection(id);
      setConnections(prev => prev.filter(conn => conn.id !== id));
      return true;
    } catch (err) {
      console.error('Failed to delete connection:', err);
      throw err;
    }
  }, []);

  /**
   * Test a connection
   */
  const testConnection = useCallback(async (connectionData) => {
    try {
      const result = await connectionService.testConnection(connectionData);
      return result;
    } catch (err) {
      console.error('Failed to test connection:', err);
      return { success: false, message: err.message };
    }
  }, []);

  /**
   * Connect to a database
   */
  const connectToDatabase = useCallback(async (id) => {
    try {
      const result = await connectionService.connectToDatabase(id);
      // Update the connection's last connected time in local state
      setConnections(prev =>
        prev.map(conn =>
          conn.id === id
            ? { ...conn, lastConnectionAt: new Date().toISOString() }
            : conn
        )
      );
      return result;
    } catch (err) {
      console.error('Failed to connect:', err);
      throw err;
    }
  }, []);

  // Fetch connections on mount
  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  return {
    connections,
    isLoading,
    error,
    fetchConnections,
    addConnection,
    updateConnection,
    deleteConnection,
    testConnection,
    connectToDatabase
  };
}

export default useConnections;

