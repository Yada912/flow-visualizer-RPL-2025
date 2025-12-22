// Type definitions for the Flow Visualizer application

export type NodeType = 'start' | 'end' | 'checklist' | 'timer' | 'information' | 'push';

export type TaskStatus = 'pending' | 'in-progress' | 'completed';

// Individual checklist item
export interface ChecklistItem {
    id: string;
    text: string;
    completed: boolean;
    required?: boolean;
}

// Data stored in a node
export interface NodeData {
    label: string;
    priority?: boolean;

    // Checklist-specific
    items?: ChecklistItem[];

    // Timer-specific
    duration?: number; // in seconds
    extensible?: boolean;
    timerStartType?: 'manual' | 'auto'; // How the timer starts

    // Information-specific
    message?: string;

    // Push-specific
    pushData?: string;
}

// Workflow node structure
export interface WorkflowNode {
    id: string;
    type: NodeType;
    position: { x: number; y: number };
    data: NodeData;
    connections: string[]; // IDs of nodes this connects to
}

// Task composed of nodes
export interface Task {
    id: string;
    name: string;
    nodes: WorkflowNode[];
    createdAt: Date;
    updatedAt: Date;
}

// Workflow containing tasks
export interface Workflow {
    id: string;
    name: string;
    description: string;
    tasks: Task[];
    createdAt: Date;
    updatedAt: Date;
}

// Worker information
export interface WorkerInfo {
    id: string;
    name: string;
    joinedAt: Date;
}

// Task assignment to a worker
export interface TaskAssignment {
    id: string;
    taskId: string;
    taskName: string;
    workerId: string;
    workerName: string;
    assignedAt: Date;
    status: TaskStatus;
    completedAt?: Date;
    currentNodeId?: string; // Track which node worker is on
    completedNodeIds: string[]; // Nodes already completed
    nodes: WorkflowNode[]; // Copy of task nodes at time of assignment
}

// Terminal entry from push nodes
export interface TerminalEntry {
    timestamp: Date;
    workerId: string;
    workerName: string;
    data: string;
}

// Standalone information message
export interface StandaloneMessage {
    id: string;
    workerId: string;
    workerName: string;
    message: string;
    sentAt: Date;
    read: boolean;
}

// Active session
export interface Session {
    id: string;
    code: string; // 6-character join code
    workflowId: string;
    workflowName: string;
    startedAt: Date;
    endedAt?: Date;
    workers: WorkerInfo[];
    assignments: TaskAssignment[];
    terminal: TerminalEntry[];
    standaloneMessages: StandaloneMessage[]; // Standalone info messages
}

// Store state shape
export interface FlowVisualizerState {
    // Workflows
    workflows: Workflow[];

    // Sessions
    currentSession: Session | null;
    sessionLogs: Session[];

    // Worker state (when in worker mode)
    currentWorker: WorkerInfo | null;

    // Workflow actions
    createWorkflow: (name: string, description: string) => string;
    updateWorkflow: (id: string, updates: Partial<Workflow>) => void;
    deleteWorkflow: (id: string) => void;

    // Task actions
    createTask: (workflowId: string, taskName: string) => string;
    updateTask: (workflowId: string, taskId: string, updates: Partial<Task>) => void;
    deleteTask: (workflowId: string, taskId: string) => void;
    duplicateTask: (workflowId: string, taskId: string, newName: string) => string;

    // Node actions
    addNode: (workflowId: string, taskId: string, node: Omit<WorkflowNode, 'id'>) => string;
    updateNode: (workflowId: string, taskId: string, nodeId: string, updates: Partial<WorkflowNode>) => void;
    deleteNode: (workflowId: string, taskId: string, nodeId: string) => void;
    connectNodes: (workflowId: string, taskId: string, fromNodeId: string, toNodeId: string) => void;
    disconnectNodes: (workflowId: string, taskId: string, fromNodeId: string, toNodeId: string) => void;

    // Session actions
    startSession: (workflowId: string) => string; // Returns session code
    endSession: () => void;
    addWorkerToSession: (workerName: string) => string; // Returns worker ID
    removeWorkerFromSession: (workerId: string) => void;

    // Assignment actions
    assignTask: (taskId: string, workerId: string) => string; // Returns assignment ID
    updateAssignmentStatus: (assignmentId: string, status: TaskStatus) => void;
    completeNode: (assignmentId: string, nodeId: string) => void;
    setCurrentNode: (assignmentId: string, nodeId: string) => void;

    // Terminal actions
    pushToTerminal: (workerId: string, workerName: string, data: string) => void;

    // Standalone message actions
    sendStandaloneMessage: (workerId: string, message: string) => string; // Returns message ID
    markMessageRead: (messageId: string) => void;

    // Worker actions
    joinSession: (sessionCode: string, workerName: string) => WorkerInfo | null;
    leaveSession: () => void;

    // State for hydration check
    hasHydrated: boolean;
    setHasHydrated: (state: boolean) => void;

    // Utility functions
    getWorkflow: (id: string) => Workflow | undefined;
    getTask: (workflowId: string, taskId: string) => Task | undefined;
    getSessionByCode: (code: string) => Session | null;
    validateTask: (task: Task) => { valid: boolean; errors: string[] };
}
