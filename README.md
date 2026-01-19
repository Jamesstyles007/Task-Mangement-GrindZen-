# MERN Task Manager Application

A comprehensive, full-stack task management solution built with the MERN stack (MongoDB, Express, React, Node.js). This application is designed to help teams and individuals organize tasks, track progress with a Kanban board, and manage priorities effectively.

## 🚀 Key Features

- **Authentication & Authorization**: Secure user registration and login using JWT and Cookies.
- **Task Management**: Create, read, update, and delete tasks.
- **Kanban Board**: Drag-and-drop support (planned/view-based) for visual workflow management.
- **Dashboard**: Real-time overview of tasks, upcoming deadlines, and activity stats.
- **Priority System**:
  - **Colors**: visual indicators for Low (Green), Medium (Yellow), High (Orange), and Urgent (Red) priorities.
  - **Immutable Details**: "Read-only" display in specific views to prevent accidental edits.
- **Activity Logs**: Detailed tracking of all changes (Status, Priority, Assignments) for accountability.
- **Search**: Client-side search functionality to instantly find tasks.
- **Responsive Design**: Modern UI built with TailwindCSS for all devices.

## 🛠️ Tech Stack

### Frontend

- **Library**: React 19
- **State Management**: Redux Toolkit
- **Routing**: React Router DOM v7
- **Styling**: TailwindCSS v4
- **Icons**: Lucide React
- **HTTP Client**: Axios

### Backend

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JSON Web Tokens (JWT), Bcrypt.js, Cookie-Parser
- **Environment**: Dotenv
- **Utilities**: Nodemailer (Email notifications)

## ⚙️ Installation & Setup

### Prerequisites

- Node.js (v14+)
- MongoDB (Local or Atlas)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd task-manager
```

### 2. Backend Setup

Navigate to the server directory and install dependencies:

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory with the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Navigate to the root directory (where the frontend package.json is located) in a new terminal:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

The application should now be running at `http://localhost:5173` (or similar Vite port).

## 📝 API Endpoints

- **Auth**: `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`
- **Tasks**: `/api/tasks` (GET, POST, PUT, DELETE)
- **Activity**: `/api/tasks/:id/activity`

## 🎨 Design Decisions

- **Priority Colors**: Stick to standard traffic-light coding for intuitive urgency recognition.
- **Immutability**: Certain fields like 'Deadline' and 'Priority' in the detail view are made read-only to emphasize deliberate planning updates via specific workflows or the main board.
