# Project Rules & Guidelines

This document outlines the core principles, constraints, and requirements for the Redis OM Studio project.

## 1. Core Objective
- **Goal**: Create a specialized GUI for Redis OM (Object Mapping) that provides deep-level query capabilities not found in standard Redis Insight.
- **Inspiration**: The UI/UX must strictly mimic **Redis Insight**. It should feel like a native extension or a specialized version of it.

## 2. Design & UI/UX
- **Theme**: Dark Mode (Premium/Utilitarian).
- **Color Palette**:
    - Backgrounds: `#161616` (Main), `#262626` (Panels/Cards).
    - Accents: `#dc382d` (Redis Red) for primary actions.
    - Text: `#ffffff` (Primary), `#8d8d8d` (Secondary).
- **Typography**: `Inter` for UI elements, `JetBrains Mono` for code/logs.
- **Layout**:
    - Sidebar navigation (left).
    - Data tables for lists (Connections).
    - Modals for actions (Add/Edit Database).
- **Icons**: Use `lucide-react`.

## 3. Tech Stack Constraints
- **Frontend**: React + Vite.
- **Backend**: Express (Node.js) for API proxying and SSR.
- **Database**: Local state for now (SQLite was considered but reverted to keep it simple/frontend-focused initially).
- **Key Libraries**:
    - `redis-om`: For Object Mapping features.
    - `redis`: For connection testing.
    - `react-router-dom`: For client-side routing.

## 4. Functional Requirements
- **Connection Management**:
    - Dashboard to list saved connections.
    - "Add Database" modal with URL parsing.
    - "Test Connection" feature to verify credentials before saving.
    - Edit/Delete functionality.
- **Redis OM Integration**:
    - Future features must focus on visualizing and querying Redis OM schemas (JSON/Hash).

## 5. Development Workflow
- **Reference Images**: Always refer to provided screenshots (e.g., `toster.png`, `connetion_modal.png`) for pixel-perfect implementation.
- **Step-by-Step**: Build components in isolation (Dashboard -> Modal -> Integration) before adding complex logic.
