# Flow Visualizer - Workflow Management System

A comprehensive web application for visual task workflow management with real-time session coordination between Commanders and Workers.

![Flow Visualizer](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![React Flow](https://img.shields.io/badge/React_Flow-11-purple?style=for-the-badge)

## 🌟 Features

### Commander Features
- **Visual Task Builder**: Create complex task workflows using a drag-and-drop node-based editor
- **Session Management**: Start work sessions and manage worker assignments in real-time
- **Task Assignment**: Assign tasks to specific workers with live tracking
- **Timeline View**: Monitor all task assignments with status updates
- **Workflow Organization**: Create and manage multiple workflows with reusable tasks

### Worker Features
- **Session Join**: Join active sessions using a unique 6-character code
- **Guided Task Execution**: Complete tasks with step-by-step node-based guidance
- **Priority System**: Focus on high-priority tasks with smart UI layout
- **Progress Tracking**: View completed tasks and session history
- **Terminal View**: Access pushed data and session logs

### Node Types
- **Start**: Beginning of a task flow
- **End**: Completion point
- **Checklist**: Interactive checklist with required/optional items
- **Timer**: Countdown timer with optional extension
- **Information**: Display important messages to workers
- **Push**: Send data to the session terminal

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd "d:\UNUD\smt 3\RPL\flow-visualizer-RPL-2025"
   ```

2. **Install dependencies** (already done):
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

## 📖 Usage Guide

### For Commanders

1. **Create a Workflow**
   - From the Commander dashboard, click "New Workflow"
   - Enter workflow name and description
   - Click "Create Workflow"

2. **Build Tasks**
   - Enter the workflow and switch to "Builder" mode
   - Click "Create Task" to add a new task
   - Drag nodes from the bottom palette onto the canvas
   - Connect nodes by dragging from one to another
   - Configure node properties in the right panel
   - Click "Save Task" to save your work

3. **Start a Session**
   - Switch to "Commanding" mode
   - Click "Start Session" - a 6-character code will be generated
   - Share this code with your workers

4. **Add Workers**
   - Click "Add Worker"
   - Enter worker name
   - Workers can also join using the session code

5. **Assign Tasks**
   - Click "Assign Task"
   - Select a task from your workflow
   - Select a worker
   - Click "Assign" - the worker will receive it immediately

6. **Monitor Progress**
   - View the timeline to see all assignments
   - Track statuses: Pending, In Progress, Completed
   - End the session when work is complete

### For Workers

1. **Join a Session**
   - From the Worker portal, enter your name
   - Input the 6-character session code from your commander
   - Click "Join Session"

2. **Execute Tasks**
   - Tasks appear automatically when assigned
   - Complete each node in sequence:
     - **Start**: Click to begin
     - **Checklist**: Check all required items
     - **Timer**: Wait for countdown (extend if allowed)
     - **Information**: Read the message
     - **Push**: Send data to terminal
     - **End**: Complete the task
   - Progress bar shows your position in the task

3. **View Terminal**
   - Click "Terminal" in the header
   - See all data pushed during the session
   - Useful for tracking work logs

## 🎨 Design Features

- **Dark Theme**: Eye-friendly interface with vibrant accents
- **Glassmorphism**: Modern blurred glass effects
- **Smooth Animations**: Fluid transitions and micro-interactions
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Color-Coded Nodes**: Each node type has a distinct color
- **Priority System**: High-priority tasks get prominent display

## 🏗️ Architecture

### Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **State Management**: Zustand with localStorage persistence  
- **Visual Editor**: React Flow
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Utilities**: date-fns, nanoid

### Project Structure
```
flow-visualizer-RPL-2025/
├── app/                          # Next.js pages
│   ├── page.tsx                  # Landing page (role selection)
│   ├── commander/                # Commander routes
│   │   ├── page.tsx              # Dashboard
│   │   └── workflow/[id]/        # Workflow detail
│   └── worker/                   # Worker routes
│       ├── page.tsx              # Worker portal
│       └── session/[code]/       # Active session
├── components/                   # React components
│   ├── commander/                # Commander components
│   │   ├── CommandingMode.tsx
│   │   ├── BuilderMode.tsx
│   │   └── nodes/                # Builder node components
│   ├── worker/                   # Worker components
│   │   ├── TaskExecutor.tsx
│   │   └── nodes/                # Worker node executors
│   └── ui/                       # Reusable UI components
├── store/                        # State management
│   └── useStore.ts               # Zustand store
├── types/                        # TypeScript types
│   └── index.ts
└── app/globals.css               # Global styles
```

## 📊 Data Flow

1. **Commander creates workflow** → Stored in Zustand → Persisted to localStorage
2. **Commander starts session** → Generates code → Available for workers
3. **Worker joins** → Added to session.workers → Visible in commanding mode
4. **Commander assigns task** → Creates assignment → Worker receives immediately
5. **Worker completes nodes** → Updates assignment status → Commander sees progress
6. **Task completed** → Assignment marked complete → Appears in worker history

## 🔄 Real-Time Updates

Currently uses **Zustand state synchronization**:
- All state changes trigger React re-renders
- localStorage provides persistence across page refreshes
- Workers and commanders see updates when state changes

**Future Enhancement**: Add WebSocket server for true real-time push notifications.

## 🧪 Testing

### Manual Testing Checklist

**Commander Flow**:
- [ ] Create workflow
- [ ] Create task with all node types
- [ ] Connect nodes (start → checklist → timer → info → push → end)
- [ ] Validate task (should pass with proper connections)
- [ ] Start session and get code
- [ ] Add worker manually
- [ ] Assign task to worker
- [ ] View timeline updates

**Worker Flow**:
- [ ] Join session with code
- [ ] Receive assigned task
- [ ] Complete checklist items
- [ ] Wait for/extend timer
- [ ] Read information
- [ ] Push data to terminal
- [ ] Complete task
- [ ] View terminal output
- [ ] See task in completed list

## 📝 Available Scripts

```bash
# Development
npm run dev          # Start development server on port 3000

# Production
npm run build        # Build for production
npm start            # Start production server

# Utilities
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
```

## 🎯 Use Cases

### Restaurant Kitchen
- **Commander**: Head chef creates prep workflows
- **Tasks**: Mise en place, cooking stages, plating
- **Workers**: Line cooks complete assigned stations
- **Nodes**: Checklists for ingredients, timers for cooking, push for order completion

### Manufacturing Assembly
- **Commander**: Production manager designs assembly workflows  
- **Tasks**: Component assembly, quality checks, packaging
- **Workers**: Assembly line operators
- **Nodes**: Step-by-step checklists, timed curing processes, data logging

### Event Management
- **Commander**: Event coordinator creates setup workflows
- **Tasks**: Venue setup, AV configuration, catering prep
- **Workers**: Event staff
- **Nodes**: Setup checklists, countdown timers, status updates

## 🚧 Known Limitations

- **Local Storage**: Data limited to 5-10MB per browser
- **No Authentication**: Anyone can access any role
- **Single Browser**: No cross-device synchronization
- **No Database**: Data lost if localStorage is cleared
- **Manual Refresh**: Workers need to refresh for new assignments (no WebSockets)

## 🔮 Future Enhancements

1. **Backend Integration**: PostgreSQL/Firebase for persistence
2. **WebSocket Server**: Real-time push notifications
3. **User Authentication**: Login system with roles
4. **Multi-Commander**: Collaborate on workflows
5. **Analytics Dashboard**: Task completion metrics
6. **Export/Import**: Save workflows as JSON
7. **Mobile App**: React Native version for workers
8. **Advanced Nodes**: Camera capture, file upload, signature
9. **Templates**: Pre-built workflow library
10. **Notifications**: Browser/email alerts for assignments

## 📄 License

This project is created for educational purposes as part of UNUD RPL coursework.

## 👥 Credits

Built with:
- Next.js by Vercel
- React Flow by webkid.io
- Zustand by Poimandres
- Tailwind CSS by Tailwind Labs
- Icons by Lucide

---

**Need Help?** Check the [Technical Documentation](./docs/technical_documentation.md) for detailed architecture and API information.

**Version**: 1.0.0  
**Last Updated**: December 2025
