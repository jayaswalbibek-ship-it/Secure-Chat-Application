# Secure Chat Application

## Synopsis

A full-stack real-time chat application built with a React frontend and a Node.js/Express backend, using MongoDB as its database and Socket.IO for live bidirectional communication. The application supports one-on-one and group conversations, media/file sharing, read receipts, online presence indicators, and a dark/light theme — all protected by JWT-based authentication and bcrypt password hashing.

---

## Tech Stack

| Layer         | Technology                                                   |
|---------------|--------------------------------------------------------------|
| Frontend      | React 19, Vite, Tailwind CSS, Framer Motion                  |
| State / Forms | React Hook Form, Zod, React Context API                      |
| Routing       | React Router DOM v7                                          |
| Real-time     | Socket.IO Client                                             |
| HTTP Client   | Axios                                                        |
| Notifications | React Hot Toast                                              |
| Backend       | Node.js, Express 5                                           |
| Database      | MongoDB via Mongoose                  8                                       |
| Auth          | JSON Web Tokens (JWT) + bcrypt                               |
| File Uploads  | Multer (local disk storage, categorized folders)             |
| Real-time     | Socket.IO Server                                             |
| Dev Tools     | Nodemon, dotenv                                              |
`
---

## Features

### Authentication
- Register with username, email, and password (minimum 6 characters)
- Login with email and password — returns a JWT used for all subsequent requests and socket connections
- Password hashes stored with bcrypt; passwords are never exposed in API responses
- Protected REST routes and Socket.IO connections both use the same JWT middleware

### Users
- Search users by username or email
- View user profiles (avatar, bio, online status, last seen)
- Update own profile (username, bio, profile picture)

### Chats
- Create one-on-one direct message conversations
- Create named group chats with multiple members
- Group admins can add and remove members
- Last message preview shown in the chat list

### Messaging
- Send text messages, images, and file attachments
- Real-time message delivery via Socket.IO (no polling)
- Read receipts — messages track which users have seen them
- Typing indicators broadcast to all room participants
- Paginated message history loaded on scroll

### File Uploads
- Upload images, documents, videos, and audio
- Files stored on disk in categorized subdirectories (`images/`, `documents/`, `videos/`, `audio/`)
- Served as static assets via `/uploads`

### Online Presence
- User status updated to `online` on socket connect, `offline` on disconnect
- `lastSeen` timestamp recorded on disconnect
- Presence events broadcast to contacts in real time

### UI / UX
- Dark and light theme with system preference detection
- Animated page transitions powered by Framer Motion
- Emoji picker for messages
- Toast notifications for all key actions
- Fully responsive layout

---

## Project Structure

```
Secure Chat Application/
├── backend/
│   ├── config/          # DB connection, Socket.IO factory, cloud config
│   ├── controllers/     # Route handler logic (auth, chat, message, user, upload)
│   ├── middleware/       # Auth guard, error handler, upload handler, validation
│   ├── models/          # Mongoose schemas (User, Chat, ChatMember, Message, MessageStatus)
│   ├── routes/          # Express routers
│   ├── services/        # Business logic layer (auth, chat, message, notification)
│   ├── sockets/         # Socket.IO event handlers (chat events, user presence)
│   ├── uploads/         # Local file storage (images, documents, videos, audio, profile)
│   ├── utils/           # JWT helpers, bcrypt wrappers, validators, async handler
│   ├── app.js           # Express app setup (CORS, routes, error middleware)
│   └── server.js        # HTTP server entry point
│
└── web/
    ├── src/
    │   ├── components/  # Reusable UI — chat panel, layout, common elements
    │   ├── context/     # React contexts (Auth, Chat, Socket, Theme)
    │   ├── hooks/       # Custom hooks
    │   ├── pages/       # Route-level pages (Home, Chat, Group, Profile, Settings, Auth)
    │   ├── routes/      # AppRouter — protected and public route definitions
    │   ├── services/    # Axios API call wrappers
    │   ├── socket/      # Socket.IO client setup
    │   ├── styles/      # Global CSS / Tailwind config
    │   └── utils/       # Frontend utility helpers
    └── index.html
```

---

## API Overview

| Method | Endpoint                          | Description                        |
|--------|-----------------------------------|------------------------------------|
| POST   | `/api/auth/register`              | Register a new user                |
| POST   | `/api/auth/login`                 | Login and receive a JWT            |
| GET    | `/api/auth/me`                    | Get the authenticated user         |
| GET    | `/api/users`                      | Search / list users                |
| GET    | `/api/users/:id`                  | Get a user by ID                   |
| PUT    | `/api/users/profile`              | Update own profile                 |
| POST   | `/api/chats`                      | Create a chat (DM or group)        |
| GET    | `/api/chats`                      | Get all chats for the current user |
| GET    | `/api/chats/:id`                  | Get a single chat with members     |
| POST   | `/api/chats/:id/members`          | Add a member (admin only)          |
| DELETE | `/api/chats/:id/members/:userId`  | Remove a member (admin only)       |
| POST   | `/api/messages`                   | Send a message                     |
| GET    | `/api/messages/:chatId`           | Get paginated messages for a chat  |
| PUT    | `/api/messages/:messageId/read`   | Mark a message as read             |
| POST   | `/api/uploads`                    | Upload a file                      |

### Socket.IO Events

| Event           | Direction       | Description                                    |
|-----------------|-----------------|------------------------------------------------|
| `join_chat`     | Client → Server | Join a chat room                               |
| `leave_chat`    | Client → Server | Leave a chat room                              |
| `send_message`  | Client → Server | Send a message via socket                      |
| `new_message`   | Server → Client | Broadcast a new message to room members        |
| `message_read`  | Client → Server | Mark a message as read                         |
| `typing`        | Client → Server | Notify others that the user is typing          |
| `stop_typing`   | Client → Server | Notify others that the user stopped typing     |
| `user_online`   | Server → Client | Notify contacts that a user came online        |
| `user_offline`  | Server → Client | Notify contacts that a user went offline       |

---

## Getting Started

### Run with Docker

Docker Compose starts the production frontend, API, and MongoDB. Uploaded files and database data are kept in named volumes.

1. Copy `.env.example` to `.env` in the project root and replace `JWT_SECRET` with a long, random secret.
2. Build and start the services:

```bash
docker compose up --build -d
```

Open `http://localhost:8080`. Set `WEB_PORT` in `.env` to use another host port. For access from another hostname or LAN address, set `CLIENT_ORIGIN` to the browser-facing origin as well.

View service logs with `docker compose logs -f`, and stop the services with `docker compose down`. The named volumes remain when stopped; `docker compose down -v` also deletes the database and uploaded files.

### Prerequisites
- Node.js 18+
- MongoDB instance (local or Atlas)

### Environment Variables

Create a `.env` file inside the `backend/` directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/secure-chat
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
UPLOAD_DIR=uploads
```

Create a `.env` file inside the `web/` directory:

```env
VITE_API_URL=http://localhost:5000
```

### Installation

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../web
npm install
```

### Running Locally

You need two terminals running simultaneously.

```bash
# Terminal 1 — Backend
cd backend
npm run dev
```

```bash
# Terminal 2 — Frontend
cd web
npm run dev
```

The frontend runs at `http://localhost:5173` and the backend API at `http://localhost:5000`.

### Sharing Over the Network (ngrok)

To access the app from other devices or share it externally:

```bash
# Terminal 3 — expose the frontend
ngrok http 5173
```

> Update `VITE_API_URL` in `web/.env` to point to your backend's ngrok tunnel if the backend also needs to be publicly accessible.

---

## Security Notes

- Passwords are hashed with bcrypt before storage and never returned in any API response.
- JWTs are used for both REST and Socket.IO authentication via a shared middleware.
- CORS is configured to allow all origins in development and restricted to `CLIENT_ORIGIN` in production.
- File upload types and sizes are validated by Multer middleware before reaching controllers.
- All async controller functions are wrapped in a centralized `asyncHandler` to prevent unhandled promise rejections from crashing the server.
