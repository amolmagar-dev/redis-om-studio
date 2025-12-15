# 00 - Project Overview & Architecture

## Project Vision

Redis OM Studio is a powerful GUI tool designed specifically for Redis OM (Object Mapping). Unlike general-purpose Redis tools like RedisInsight, this tool provides deep-level query capabilities and a user-friendly interface tailored for working with Redis OM schemas, entities, and queries.

## Inspiration Sources

### MongoDB Compass

- **Schema Tab**: Visual schema analysis with field type distribution
- **Aggregation Pipeline Builder**: Drag-and-drop pipeline construction
- **Documents Tab**: Multiple view modes (Table, JSON, Tree)
- **Index Management**: Visual index creation and management
- **Query Performance**: Explain plan visualization

### RedisInsight

- **Browser**: Key browser with filtering and CRUD operations
- **Workbench**: Monaco editor for Redis commands
- **CLI Integration**: Embedded terminal
- **Memory Analysis**: Visual memory breakdown
- **Profiler**: Real-time command monitoring

## Redis OM Studio - Unique Value Proposition

1. **Schema-First Design**: Define and visualize Redis OM schemas
2. **Entity Browser**: Browse entities as structured objects, not raw keys
3. **Visual Query Builder**: Build Redis OM queries without writing code
4. **Index Visualization**: Understand and manage RediSearch indexes
5. **Type-Safe Operations**: CRUD operations with schema validation

## Application Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Redis OM Studio                          │
├─────────────────────────────────────────────────────────────────┤
│  Frontend (React + Vite)                                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │Connection│ │  Schema  │ │  Entity  │ │  Query   │           │
│  │ Manager  │ │ Designer │ │  Browser │ │ Builder  │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐                        │
│  │  Index   │ │   CLI    │ │ Settings │                        │
│  │ Manager  │ │Workbench │ │          │                        │
│  └──────────┘ └──────────┘ └──────────┘                        │
├─────────────────────────────────────────────────────────────────┤
│  Backend (Express + SSR)                                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  API Layer                                                │  │
│  │  - Connection APIs                                        │  │
│  │  - Schema APIs                                            │  │
│  │  - Entity CRUD APIs                                       │  │
│  │  - Query Execution APIs                                   │  │
│  │  - Index Management APIs                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│  Data Layer                                                     │
│  ┌──────────────────┐    ┌──────────────────┐                  │
│  │  Redis Client    │    │  Local Storage   │                  │
│  │  (redis-om)      │    │  (connections)   │                  │
│  └──────────────────┘    └──────────────────┘                  │
└─────────────────────────────────────────────────────────────────┘
```

## Module Overview

| Module                      | Priority | Status      | Description                        |
| --------------------------- | -------- | ----------- | ---------------------------------- |
| 01 - Design System          | High     | Planned     | Theme, typography, components      |
| 02 - Connection Management  | High     | In Progress | Connect and manage Redis instances |
| 03 - Schema Designer        | High     | Planned     | Define and edit Redis OM schemas   |
| 04 - Entity Browser         | High     | Planned     | Browse and manage entities         |
| 05 - Query Builder          | Medium   | Planned     | Visual query construction          |
| 06 - Index Manager          | Medium   | Planned     | Manage RediSearch indexes          |
| 07 - CLI Workbench          | Low      | Planned     | Raw Redis command execution        |
| 08 - Settings & Preferences | Low      | Planned     | App configuration                  |
| 09 - API & Backend          | High     | In Progress | Server-side architecture           |

## Tech Stack

### Frontend

- **React 19** - UI library
- **Vite 7** - Build tool and dev server
- **React Router 6** - Client-side routing
- **Lucide React** - Icon library
- **CSS Variables** - Theming system

### Backend

- **Express 5** - HTTP server
- **redis** - Redis client
- **redis-om** - Object mapping library
- **better-sqlite3** - SQLite database for persistent storage

### Development

- **ESLint** - Code linting
- **Nodemon** - Hot reloading for server

## Navigation Structure

```
┌─────────────────────────────────────────────────────────────────┐
│ [Sidebar]                                                       │
│ ├── Databases (Connection Dashboard)                            │
│ │   └── [Selected Database]                                     │
│ │       ├── Browser (Entity Browser)                            │
│ │       ├── Schemas (Schema Designer)                           │
│ │       ├── Queries (Query Builder)                             │
│ │       ├── Indexes (Index Manager)                             │
│ │       └── CLI (Workbench)                                     │
│ ├── Cloud (Future: Redis Cloud integration)                     │
│ ├── Notifications                                               │
│ ├── Help                                                        │
│ ├── Settings                                                    │
│ └── GitHub                                                      │
└─────────────────────────────────────────────────────────────────┘
```

## Development Phases

### Phase 1: Foundation (Current)

- [x] Project setup with Vite + React + Express
- [x] Basic connection dashboard
- [x] Connection modals (Add/Edit)
- [x] Test connection functionality
- [ ] Complete design system
- [ ] Persistent connection storage

### Phase 2: Core Features

- [ ] Schema Designer module
- [ ] Entity Browser module
- [ ] Basic CRUD operations
- [ ] Connection persistence

### Phase 3: Advanced Features

- [ ] Query Builder
- [ ] Index Manager
- [ ] CLI Workbench
- [ ] Export/Import functionality

### Phase 4: Polish & Enhancement

- [ ] Performance optimization
- [ ] Keyboard shortcuts
- [ ] Context menus
- [ ] Advanced filtering
- [ ] Bulk operations

## File Naming Conventions

- **Components**: `PascalCase.jsx` + `PascalCase.css`
- **Pages**: `PascalCase.jsx` + `PascalCase.css`
- **Utilities**: `camelCase.js`
- **Constants**: `SCREAMING_SNAKE_CASE.js` or `camelCase.js`
- **Hooks**: `useCamelCase.js`
- **Services**: `camelCaseService.js`

## Next Steps

1. Complete the Design System (Module 01)
2. Refactor existing components to use design system
3. Implement persistent connection storage
4. Build Schema Designer (Module 03)
5. Build Entity Browser (Module 04)
