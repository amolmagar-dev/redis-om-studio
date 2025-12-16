# Redis OM Studio

Redis OM Studio is a powerful GUI tool designed specifically for Redis OM (Object Mapping). It aims to provide deep-level query capabilities and a user-friendly interface for managing Redis OM schemas and data, filling the gap left by general-purpose tools like Redis Insight.

## Features

- **Connection Dashboard**: Manage your Redis connections in a centralized dashboard.
- **Add/Edit Connections**: easily add new Redis database connections or edit existing ones.
- **Test Connection**: Verify your connection details (Host, Port, Username, Password) before saving.
- **Redis Insight Theme**: A familiar, dark-themed UI inspired by Redis Insight for a seamless experience.

## Tech Stack

- **Frontend**: React, Vite
- **Styling**: Vanilla CSS (with CSS variables for theming)
- **Icons**: Lucide React
- **Backend**: Express (for SSR and API proxying)
- **Redis Client**: `redis` package for connection testing

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd redis-om-studio
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:8000`.

## Project Structure

- `src/components`: Reusable UI components (Modals, Toasts, etc.)
- `src/pages`: Main application pages (ConnectionDashboard)
- `server.js`: Express server setup for SSR and API endpoints
- `index.css`: Global styles and theme variables

## Docker Deployment

The application is available as a Docker image.

### Pull from Docker Hub

```bash
docker pull amolmagardev/redis-om-studio:latest
```

### Run Container

```bash
docker run -d -p 8000:8000 amolmagardev/redis-om-studio:latest
```

The application will be available at `http://localhost:8000`.

## Repository Overview

- **`server.js`**: Development server with Vite middleware.
- **`server-prod.js`**: Production server for Docker environment.
- **`src/pages`**: Main application pages (`ConnectionDashboard`, `DatabaseExplorer`).
- **`src/services`**: API clients for backend communication.
- **`server/routes`**: Express API endpoints.

## Usage

1. **Add a Database**: Click "Add Redis database" on the dashboard.
2. **Enter Details**: Provide your Redis connection URL (e.g., `redis://localhost:6379`) or manually enter host/port details.
3. **Test Connection**: Click "Test Connection" to verify connectivity.
4. **Save**: Click "Add Database" to save the connection to your local dashboard.

## Future Roadmap

- Deep-level query builder for Redis OM
- Schema visualization
- Data browsing and editing

## References

- [Redis OM Documentation](https://www.npmjs.com/package/redis-om?activeTab=readme)
