/**
 * Connection Context
 *
 * React context for sharing connection state across the application.
 * Provides access to connections, active connection, and CRUD operations.
 */

import React, { createContext, useContext, useState } from "react";
import { useConnections } from "../hooks/useConnections";

const ConnectionContext = createContext(null);

/**
 * Connection Provider Component
 */
export function ConnectionProvider({ children }) {
  const connectionState = useConnections();
  const [activeConnection, setActiveConnection] = useState(null);

  const value = {
    ...connectionState,
    activeConnection,
    setActiveConnection,
  };

  return <ConnectionContext.Provider value={value}>{children}</ConnectionContext.Provider>;
}

/**
 * Hook to access connection context
 */
export function useConnectionContext() {
  const context = useContext(ConnectionContext);

  if (!context) {
    throw new Error("useConnectionContext must be used within a ConnectionProvider");
  }

  return context;
}

export default ConnectionContext;
