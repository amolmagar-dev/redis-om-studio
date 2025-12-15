import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { ConnectionProvider } from './context/ConnectionContext'
import ConnectionDashboard from './pages/ConnectionDashboard'
import './index.css'
import './App.css'

export function App() {
  return (
    <ConnectionProvider>
      <Routes>
        <Route path="/" element={<ConnectionDashboard />} />
      </Routes>
    </ConnectionProvider>
  )
}
