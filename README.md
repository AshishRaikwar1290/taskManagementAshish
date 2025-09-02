# Task Management System Frontend

A responsive React-based task management system with user authentication and role-based access control.

## Features

- **Authentication**: Login with token/session handling
- **User Management**: Create and list users (admin only)
- **Task Management**: Full CRUD operations for tasks
- **Task Assignment**: Assign tasks to users with role-based permissions
- **Pagination**: Task listing with pagination support
- **Responsive Design**: Mobile-friendly interface

## Quick Start

1. **Install dependencies and start both servers:**
   ```bash
   npm install
   npm run dev:full
   ```
   
   Or run them separately:
   ```bash
   # Terminal 1 - API Server
   npm run api
   
   # Terminal 2 - Frontend Server
   npm run dev
   ```

2. **Open your browser:**
   Navigate to `http://localhost:3000`

3. **Login credentials:**
   - Admin: `admin@example.com` / `password`
   - User: `john@example.com` / `password`
   - User: `jane@example.com` / `password`

## Project Structure

```
src/
├── components/
│   ├── Login.js          # Authentication component
│   ├── Navigation.js     # Navigation bar
│   ├── TaskList.js       # Task management with CRUD
│   └── UserList.js       # User management
├── AuthContext.js        # Authentication state management
├── api.js               # Mock API service
├── App.js               # Main application component
└── index.js             # React entry point
```

## API Integration

The app uses a mock API service (`src/api.js`) that simulates:
- User authentication
- CRUD operations for tasks and users
- Pagination support
- Role-based access control

To integrate with a real backend, replace the mock API calls in `api.js` with actual HTTP requests to your REST API endpoints.

## Role-Based Access Control

- **Admin users** can:
  - Create, edit, and delete any task
  - Create new users
  - View all users

- **Regular users** can:
  - Create new tasks
  - Edit and delete only their own tasks
  - View all users (read-only)

## Responsive Design

The interface adapts to different screen sizes:
- Desktop: Full navigation and multi-column layouts
- Tablet/Mobile: Stacked navigation and single-column layouts
- Touch-friendly buttons and form elements