# Interview Preparation Guide: MERN Task Manager

This guide is designed to help you explain your project confidently in technical interviews. It covers the "What", "Why", and "How" of your application.

## 1. Project Overview (The "Elevator Pitch")

"I built a full-stack Task Management application using the MERN stack. It allows users to manage tasks with a Kanban-style board, track real-time activity, and collaborate with team members. I focused heavily on UX, implementing granular priority systems, activity logging, and a responsive dashboard."

## 2. Technical Architecture & Decisions

### Why Redux Toolkit?

- **Reason**: To manage complex global state like the task list, user authentication status, and modal visibility (e.g., Task Detail view).
- **Benefit**: Eliminates "prop drilling" and makes state predictable.

### Why TailwindCSS?

- **Reason**: For rapid UI development and consistent design tokens.
- **Benefit**: Used utility classes for responsive design and custom color schemes (e.g., the specific Green/Yellow/Orange/Red priority system).

### Backend Structure (MVC Pattern)

- **Model**: Mongoose schemas for Task, User, Workspace.
- **View**: React Frontend (JSON API response).
- **Controller**: Logic for handling requests (e.g., `taskController.js`).

## 3. Key Challenges & Solutions

### Challenge 1: Real-time Priority Updates

- **Problem**: Users couldn't see priority changes reflected immediately in the activity log.
- **Solution**: Modified the backend `taskController` to explicitly check for `req.body.priority` changes and create a discrete `ActivityLog` entry. On the frontend, I updated the `TaskDetail` component to fetch and display these logs instantly.

### Challenge 2: Client-side Search Optimization

- **Problem**: Implementing search without overwhelming the backend with requests for every keystroke.
- **Solution**: Implemented client-side filtering on the Redux state. Since we already fetch tasks for the board, filtering them locally is instant and reduces server load.

### Challenge 3: Immutable Fields

- **Problem**: Need to prevent accidental edits to critical fields like Deadlines in the detail view.
- **Solution**: Converted interactive input components into static display elements in `TaskDetail.jsx` conditionally, making them "read-only" in that specific context while keeping them editable in other views if necessary.

## 4. Common Interview Questions

**Q: How do you handle Authentication?**

- **A**: "I used JSON Web Tokens (JWT). When a user logs in, the backend issues a token which is stored in an HTTP-only cookie for security. This prevents XSS attacks from accessing the token."

**Q: How does the Kanban board work?**

- **A**: "It renders columns based on task status ('To Do', 'In Progress', etc.). Tasks are mapped to these columns. Moving a task updates its `status` field in the database."

**Q: How would you scale this?**

- **A**: "I would implement pagination for the task list to handle thousands of tasks, add WebSockets (Socket.io) for true real-time collaboration so users don't need to refresh to see changes, and implement Redis for caching frequently accessed data."

## 5. Code Highlight (Show off this logic!)

Explain how you customized the priority colors:

```javascript
const getPriorityColor = (p) => {
  switch (p) {
    case "Low":
      return "bg-green-50 text-green-700...";
    case "Medium":
      return "bg-yellow-50 text-yellow-700...";
    // ...
  }
};
```

_This shows attention to detail and ability to map business logic (Priority Levels) to UI implementation (CSS Classes)._
