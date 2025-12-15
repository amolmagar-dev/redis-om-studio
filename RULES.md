# Redis OM Studio - Project Rules

## Core Design Principles

### 1. Consistent UI Theme

- Every page and module must follow the same visual theme
- Use consistent fonts, colors, and styling across the entire interface
- Maintain the Redis Insight-inspired dark theme aesthetic
- All colors must be defined in CSS variables (`index.css`)

### 2. Clean and Uncluttered Design

- UI should remain neat and user-friendly
- Avoid cluttered layouts
- Use proper spacing and visual hierarchy
- Follow the principle of progressive disclosure

### 3. No Hard-Coding

- No hard-coded values anywhere in the codebase
- Use configuration files for environment-specific settings
- Use CSS variables for theming values
- Use constants files for magic numbers and strings

### 4. Reusable Components

- UI components must be in separate, detachable files
- Each component should have its own `.jsx` and `.css` file pair
- Components should be self-contained and portable
- Follow the single responsibility principle

### 5. Best Practices

- Follow React best practices (hooks, functional components)
- Use meaningful variable and function names
- Write clean, readable, and maintainable code
- Keep components small and focused
- Use proper error handling

## Project Structure Guidelines

```
src/
├── components/          # Reusable UI components
│   └── common/          # Generic components (Button, Input, Modal, etc.)
├── pages/               # Page-level components
├── hooks/               # Custom React hooks
├── services/            # API calls and external service integrations
├── utils/               # Helper functions and utilities
├── constants/           # Application constants
├── context/             # React context providers
└── styles/              # Global styles and theme

server/
├── routes/              # API route handlers
├── services/            # Business logic services
├── database/            # SQLite database setup and migrations
├── middleware/          # Express middleware
├── utils/               # Server utilities
└── pool/                # Redis connection pool
```

## Data Persistence

All persistent data is stored in SQLite:

- **Location**: `~/.redis-om-studio/redis-om-studio.db`
- **Library**: `better-sqlite3` for synchronous, high-performance access
- **Features**: WAL mode enabled for concurrent read/write operations

## CSS Guidelines

- Use CSS variables for all colors, spacing, and common values
- Follow BEM-like naming convention for CSS classes
- Keep component styles co-located with components
- Prefer flexbox and grid for layouts
- Use `rem` units for typography and spacing

## Component Guidelines

- One component per file
- Export component as default
- Props should be destructured in function parameters
- Use PropTypes or TypeScript for type checking (optional)
- Component files should be PascalCase

## State Management

- Use React hooks for local state
- Use Context API for shared state
- Keep state as close to where it's used as possible
- Avoid prop drilling - use composition or context

## API Design

- All API endpoints prefixed with `/api/`
- Use consistent response format: `{ success: boolean, data?: any, message?: string }`
- Implement proper error handling and status codes
- Use async/await for asynchronous operations

## Git Commit Guidelines

- Use conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, `style:`, `refactor:`
- Keep commits atomic and focused
- Write clear commit messages

## Testing (Future)

- Write unit tests for utility functions
- Write integration tests for critical flows
- Test component rendering and user interactions
