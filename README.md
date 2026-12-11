# Eventify — Event Management & Registration Platform

Eventify is a full-stack web application that helps organizations create events, customize event pages, manage ticket categories, build registration forms, and manage participant registrations.

## Features

- Organization registration and login
- Secure password hashing and JWT authentication
- Create, edit, publish, and manage events
- Event landing page builder
- Dynamic registration form builder
- Ticket category and quantity management
- Public event pages and participant registration
- Registration capacity and availability checks
- Participant registration dashboard
- Search, filter, and CSV export

## Technology Stack

### Frontend
- React 19 and Vite
- React Router
- Tailwind CSS and DaisyUI
- Axios
- Recharts
- Lucide React
- React Hot Toast
- PapaParse

### Backend
- Node.js and Express.js
- MongoDB and Mongoose
- JWT and bcryptjs
- Cookie Parser and CORS
- Express Validator
- Multer
- Cloudinary
- Nodemailer

## Project Structure

- `frontend/` — React application
- `backend/config/` — database and service configuration
- `backend/controllers/` — application controllers
- `backend/middleware/` — authentication and error handling
- `backend/models/` — MongoDB models
- `backend/routes/` — API routes
- `backend/services/` — service logic
- `backend/utils/` — utility functions
- `backend/validators/` — validation logic

## Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB instance

## Installation

### 1. Backend setup

Open a terminal in the project root:

    cd backend
    npm install

Create `backend/.env` using `backend/.env.example` as a reference. Configure your own MongoDB connection string and JWT secret.

Required environment variables:

    PORT=5001
    NODE_ENV=development
    MONGODB_URI=your_mongodb_connection_string
    JWT_SECRET=your_secure_jwt_secret
    FRONTEND_URL=http://localhost:5173

Start the backend:

    npm run dev

Backend URL: http://localhost:5001

### 2. Frontend setup

Open another terminal in the project root:

    cd frontend
    npm install
    npm run dev

Frontend URL: http://localhost:5173

Open the frontend URL in your browser.

## API Route Groups

| Endpoint | Description |
|---|---|
| `/api/auth` | Organization authentication |
| `/api/events` | Event management |
| `/api/public/events` | Public event details and registration |
| `/api/ticket-categories` | Ticket category management |
| `/api/registrations` | Registration management |
| `/api/landing-pages` | Landing page management |
| `/api/registration-forms` | Registration form management |

## Database Models

- Organization
- Event
- TicketCategory
- Registration
- LandingPage
- RegistrationForm

## Security

- Passwords are hashed before storage.
- Protected routes use JWT authentication.
- Authentication cookies are HTTP-only.
- Environment files containing secrets must not be committed to GitHub.
- Public registrations validate event and ticket availability.

## Future Enhancements

- Online payment integration
- QR-code ticket generation and verification
- Email notifications
- Advanced analytics and reporting

## License

Developed for educational and demonstration purposes.
