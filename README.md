# Admin Panel - School Management Frontend

Professional React + TypeScript admin panel for School Management System.

## Features

- 🔐 **Authentication** - Login/Register with JWT tokens
- 📊 **Dashboard** - Overview statistics (Users, Students, Logs)
- 🎓 **Students Management** - Full CRUD operations
- 👥 **Users Management** - View all users
- 📋 **Logs** - View system logs

## Tech Stack

- React 18 + TypeScript
- Vite (Fast build tool)
- Tailwind CSS (Styling)
- React Router (Routing)
- Axios (API calls)

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open browser:**
   - Frontend: http://localhost:3000
   - Backend API: http://127.0.0.1:8000 (should be running)

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder.

## Project Structure

```
src/
├── components/     # Reusable components (Layout, etc.)
├── context/        # React Context (AuthContext)
├── pages/          # Page components (Login, Dashboard, Students, etc.)
├── services/       # API service (axios setup)
├── types/          # TypeScript type definitions
├── App.tsx         # Main app component with routes
├── main.tsx        # Entry point
└── index.css       # Global styles
```

## API Configuration

The frontend connects to the backend API at `http://127.0.0.1:8000`.

Make sure your backend is running before starting the frontend!
