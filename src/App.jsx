import React from 'react'
import { Routes, Route } from 'react-router-dom'
import ConnectionDashboard from './pages/ConnectionDashboard'
import './index.css'
import './App.css'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<ConnectionDashboard />} />
    </Routes>
  )
}
