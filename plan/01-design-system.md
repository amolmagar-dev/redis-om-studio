# 01 - Design System & Theme

## Overview

A comprehensive design system ensures visual consistency across all modules. This document defines the foundational design tokens, components, and patterns used throughout Redis OM Studio.

## Design Philosophy

- **Dark-First**: Primary dark theme inspired by RedisInsight
- **Minimal & Clean**: Reduce visual noise, focus on content
- **Consistent**: Same patterns everywhere
- **Accessible**: Proper contrast ratios and keyboard navigation

## Color Palette

### Primary Colors (Dark Theme)

```css
:root {
  /* Background Hierarchy */
  --bg-primary: #161616; /* Main app background */
  --bg-secondary: #262626; /* Cards, panels, elevated surfaces */
  --bg-tertiary: #303030; /* Hover states, nested elements */
  --bg-elevated: #393939; /* Popovers, dropdowns, tooltips */

  /* Text Hierarchy */
  --text-primary: #ffffff; /* Headings, important text */
  --text-secondary: #a8a8a8; /* Body text, descriptions */
  --text-tertiary: #6f6f6f; /* Placeholders, disabled, hints */
  --text-inverse: #161616; /* Text on light backgrounds */

  /* Brand Colors */
  --brand-red: #dc382d; /* Primary actions, brand identity */
  --brand-red-hover: #b92b22; /* Hover state for brand red */
  --brand-red-light: #ff4d4d; /* Lighter variant for accents */

  /* Status Colors */
  --status-success: #2e7d32; /* Success states, connected */
  --status-success-bg: rgba(46, 125, 50, 0.15);
  --status-error: #d32f2f; /* Error states, disconnected */
  --status-error-bg: rgba(211, 47, 47, 0.15);
  --status-warning: #ed6c02; /* Warning states */
  --status-warning-bg: rgba(237, 108, 2, 0.15);
  --status-info: #0288d1; /* Info states */
  --status-info-bg: rgba(2, 136, 209, 0.15);

  /* Borders & Separators */
  --border-color: #393939; /* Default borders */
  --border-focus: #5c5c5c; /* Focused element borders */
  --border-hover: #4a4a4a; /* Hover state borders */

  /* Special */
  --overlay-bg: rgba(0, 0, 0, 0.6); /* Modal overlays */
  --shadow-color: rgba(0, 0, 0, 0.4); /* Box shadows */
}
```

### Data Type Colors

```css
:root {
  /* Redis Data Types */
  --type-string: #3b82f6; /* Blue */
  --type-hash: #10b981; /* Emerald */
  --type-list: #f59e0b; /* Amber */
  --type-set: #8b5cf6; /* Violet */
  --type-zset: #ec4899; /* Pink */
  --type-stream: #14b8a6; /* Teal */
  --type-json: #f97316; /* Orange */
}
```

## Typography

### Font Families

```css
:root {
  --font-sans: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-mono: "JetBrains Mono", "Fira Code", "Consolas", monospace;
}
```

### Font Sizes

```css
:root {
  --text-xs: 0.75rem; /* 12px - Labels, badges */
  --text-sm: 0.875rem; /* 14px - Body text, buttons */
  --text-base: 1rem; /* 16px - Default size */
  --text-lg: 1.125rem; /* 18px - Subheadings */
  --text-xl: 1.25rem; /* 20px - Section titles */
  --text-2xl: 1.5rem; /* 24px - Page titles */
  --text-3xl: 1.875rem; /* 30px - Large headings */
}
```

### Font Weights

```css
:root {
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
}
```

## Spacing Scale

```css
:root {
  --space-0: 0;
  --space-1: 0.25rem; /* 4px */
  --space-2: 0.5rem; /* 8px */
  --space-3: 0.75rem; /* 12px */
  --space-4: 1rem; /* 16px */
  --space-5: 1.25rem; /* 20px */
  --space-6: 1.5rem; /* 24px */
  --space-8: 2rem; /* 32px */
  --space-10: 2.5rem; /* 40px */
  --space-12: 3rem; /* 48px */
  --space-16: 4rem; /* 64px */
}
```

## Border Radius

```css
:root {
  --radius-none: 0;
  --radius-sm: 2px; /* Buttons, inputs */
  --radius-md: 4px; /* Cards, panels */
  --radius-lg: 8px; /* Modals, large containers */
  --radius-xl: 12px; /* Feature cards */
  --radius-full: 9999px; /* Pills, avatars */
}
```

## Shadows

```css
:root {
  --shadow-sm: 0 1px 2px var(--shadow-color);
  --shadow-md: 0 4px 6px var(--shadow-color);
  --shadow-lg: 0 10px 15px var(--shadow-color);
  --shadow-xl: 0 20px 25px var(--shadow-color);
}
```

## Component Specifications

### Buttons

#### Primary Button

```css
.btn-primary {
  background-color: var(--brand-red);
  color: white;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-sm);
  font-weight: var(--font-medium);
  font-size: var(--text-sm);
  height: 36px;
}
```

#### Secondary Button

```css
.btn-secondary {
  background-color: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  /* Same dimensions as primary */
}
```

#### Ghost Button

```css
.btn-ghost {
  background-color: transparent;
  color: var(--text-secondary);
  /* No border */
}
```

#### Icon Button

```css
.btn-icon {
  width: 32px;
  height: 32px;
  padding: var(--space-2);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
}
```

### Input Fields

```css
.input-field {
  height: 36px;
  padding: var(--space-2) var(--space-3);
  background-color: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--text-primary);
  font-size: var(--text-sm);
}

.input-field:focus {
  border-color: var(--brand-red);
  outline: none;
}

.input-field::placeholder {
  color: var(--text-tertiary);
}
```

### Cards & Panels

```css
.panel {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: var(--space-4);
}

.card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
}
```

### Modals

```css
.modal-overlay {
  background: var(--overlay-bg);
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  max-width: 600px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: var(--shadow-xl);
}

.modal-header {
  padding: var(--space-4) var(--space-6);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-body {
  padding: var(--space-6);
}

.modal-footer {
  padding: var(--space-4) var(--space-6);
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
}
```

### Tables

```css
.table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}

.table th {
  text-align: left;
  padding: var(--space-3) var(--space-4);
  color: var(--text-primary);
  font-weight: var(--font-semibold);
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-secondary);
}

.table td {
  padding: var(--space-3) var(--space-4);
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-color);
}

.table tr:hover td {
  background: var(--bg-secondary);
}
```

### Tooltips

```css
.tooltip {
  background: var(--bg-elevated);
  color: var(--text-primary);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  box-shadow: var(--shadow-md);
  max-width: 200px;
}
```

### Badges & Pills

```css
.badge {
  display: inline-flex;
  align-items: center;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.badge-success {
  background: var(--status-success-bg);
  color: var(--status-success);
}

.badge-error {
  background: var(--status-error-bg);
  color: var(--status-error);
}

.pill {
  border-radius: var(--radius-full);
  /* Same as badge otherwise */
}
```

## Reusable Component Library

### Required Components to Build

1. **Button** - Primary, Secondary, Ghost, Icon variants
2. **Input** - Text, Password, Number, Search variants
3. **Select** - Dropdown select with custom styling
4. **Checkbox** - Custom styled checkbox
5. **Toggle** - Switch toggle
6. **Modal** - Reusable modal container
7. **Toast** - Notification toasts (exists)
8. **Tooltip** - Hover tooltips
9. **Badge** - Status badges
10. **Tabs** - Tab navigation
11. **Table** - Data table with sorting/filtering
12. **Tree** - Hierarchical tree view
13. **Dropdown** - Context menus, dropdowns
14. **Loader** - Loading spinners/skeletons
15. **EmptyState** - Empty state illustrations

### Component File Structure

```
src/components/common/
├── Button/
│   ├── Button.jsx
│   └── Button.css
├── Input/
│   ├── Input.jsx
│   └── Input.css
├── Modal/
│   ├── Modal.jsx
│   └── Modal.css
├── Toast/
│   ├── Toast.jsx
│   └── Toast.css
└── index.js  # Export all components
```

## Icons

Use **Lucide React** for all icons:

- Consistent 24px default size
- `strokeWidth={1.5}` for standard icons
- `strokeWidth={2}` for emphasis

### Common Icons

| Purpose    | Icon                             |
| ---------- | -------------------------------- |
| Database   | `Database`                       |
| Add        | `Plus`                           |
| Edit       | `Edit2`, `Pencil`                |
| Delete     | `Trash2`                         |
| Settings   | `Settings`                       |
| Search     | `Search`                         |
| Close      | `X`                              |
| Check      | `Check`                          |
| Warning    | `AlertTriangle`                  |
| Error      | `AlertCircle`                    |
| Info       | `Info`                           |
| Connection | `Link`, `Unlink`                 |
| Expand     | `ChevronDown`, `ChevronRight`    |
| Menu       | `MoreVertical`, `MoreHorizontal` |

## Animation Guidelines

### Transitions

```css
:root {
  --transition-fast: 150ms ease;
  --transition-normal: 200ms ease;
  --transition-slow: 300ms ease;
}
```

### Standard Animations

- **Hover states**: `transition: all var(--transition-fast)`
- **Modal open/close**: `transition: opacity var(--transition-normal), transform var(--transition-normal)`
- **Expanding sections**: `transition: height var(--transition-slow)`

## Accessibility Requirements

1. **Color Contrast**: Minimum 4.5:1 for normal text, 3:1 for large text
2. **Focus States**: Visible focus indicators on all interactive elements
3. **Keyboard Navigation**: Full keyboard support for all interactions
4. **ARIA Labels**: Proper labels for screen readers
5. **Reduced Motion**: Respect `prefers-reduced-motion`

## Implementation Checklist

- [ ] Create CSS variables file with all design tokens
- [ ] Build Button component with all variants
- [ ] Build Input component with all variants
- [ ] Build Modal component
- [ ] Build Select component
- [ ] Build Table component
- [ ] Build Tabs component
- [ ] Build Tree component
- [ ] Update existing components to use design system
- [ ] Create component documentation/storybook
