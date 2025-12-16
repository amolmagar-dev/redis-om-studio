import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { ConnectionProvider } from './context/ConnectionContext'
import ConnectionDashboard from './pages/ConnectionDashboard'
import DatabaseExplorer from './pages/DatabaseExplorer/DatabaseExplorer'
import './index.css'
import './App.css'

export function App() {
  return (
    <ConnectionProvider>
      <Routes>
        <Route path="/" element={<ConnectionDashboard />} />
        <Route path="/database/:connectionId" element={<DatabaseExplorer />} />
      </Routes>
    </ConnectionProvider>
  )
}
