# Portfolio Website

A comprehensive full-stack portfolio website showcasing technical skills and projects.

## Features

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT-based authentication
- **Admin Dashboard**: Contact message management
- **Responsive Design**: Mobile-first approach
- **Progressive Web App**: Service worker implementation

## Project Structure

```
portfolio/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/           # Page components
│   │   └── App.tsx          # Main application component
│   └── package.json
├── backend/                  # Express backend
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── models/          # Database models
│   │   └── server.ts        # Express server
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. Clone the repository
2. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

3. Install backend dependencies:
   ```bash
   cd ../backend
   npm install
   ```

4. Set up environment variables:
   - Copy `.env.example` to `.env` in the backend directory
   - Update the MongoDB URI and JWT secret

5. Start the development servers:
   ```bash
   # Frontend (in frontend directory)
   npm run dev

   # Backend (in backend directory)
   npm run dev
   ```

## API Endpoints

### Contact Messages
- `POST /api/contact` - Send a contact message
- `GET /api/contact` - Get all messages (admin only)
- `DELETE /api/admin/:id` - Delete a message (admin only)

### Authentication
- `POST /api/auth/register` - Register admin user
- `POST /api/auth/login` - Login admin user

## Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `dist`

### Backend (Heroku)
1. Create a new Heroku app
2. Add MongoDB Atlas connection string to config vars
3. Deploy using Heroku CLI or GitHub integration

## Testing

```bash
# Frontend tests
npm run test

# Backend tests
npm run test
```

## License

MIT License