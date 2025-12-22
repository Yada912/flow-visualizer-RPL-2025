import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import {
    Workflow,
    Task,
    WorkflowNode,
    Session,
    WorkerInfo,
    TaskAssignment,
    FlowVisualizerState,
} from '@/types';

export const useStore = create<FlowVisualizerState>()(
    persist(
        (set, get) => ({
            // Initial state
            workflows: [],
            currentSession: null,
            sessionLogs: [],
            currentWorker: null,

            // Hydration state
            hasHydrated: false,
            setHasHydrated: (state) => {
                set({ hasHydrated: state });
            },

            // Workflow actions
            createWorkflow: (name, description) => {
                const id = nanoid();
                const workflow: Workflow = {
                    id,
                    name,
                    description,
                    tasks: [],
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
                set((state) => ({
                    workflows: [...state.workflows, workflow],
                }));
                return id;
            },

            updateWorkflow: (id, updates) => {
                set((state) => ({
                    workflows: state.workflows.map((w) =>
                        w.id === id ? { ...w, ...updates, updatedAt: new Date() } : w
                    ),
                }));
            },

            deleteWorkflow: (id) => {
                set((state) => ({
                    workflows: state.workflows.filter((w) => w.id !== id),
                }));
            },

            // Task actions
            createTask: (workflowId, taskName) => {
                const taskId = nanoid();
                const task: Task = {
                    id: taskId,
                    name: taskName,
                    nodes: [],
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };

                set((state) => ({
                    workflows: state.workflows.map((w) =>
                        w.id === workflowId
                            ? { ...w, tasks: [...w.tasks, task], updatedAt: new Date() }
                            : w
                    ),
                }));
                return taskId;
            },

            updateTask: (workflowId, taskId, updates) => {
                set((state) => ({
                    workflows: state.workflows.map((w) =>
                        w.id === workflowId
                            ? {
                                ...w,
                                tasks: w.tasks.map((t) =>
                                    t.id === taskId ? { ...t, ...updates, updatedAt: new Date() } : t
                                ),
                                updatedAt: new Date(),
                            }
                            : w
                    ),
                }));
            },

            deleteTask: (workflowId, taskId) => {
                set((state) => ({
                    workflows: state.workflows.map((w) =>
                        w.id === workflowId
                            ? {
                                ...w,
                                tasks: w.tasks.filter((t) => t.id !== taskId),
                                updatedAt: new Date(),
                            }
                            : w
                    ),
                }));
            },

            duplicateTask: (workflowId, taskId, newName) => {
                const workflow = get().workflows.find((w) => w.id === workflowId);
                const task = workflow?.tasks.find((t) => t.id === taskId);
                if (!task) return '';

                const newTaskId = nanoid();
                const newTask: Task = {
                    ...task,
                    id: newTaskId,
                    name: newName,
                    nodes: task.nodes.map((node) => ({
                        ...node,
                        id: nanoid(), // Generate new IDs for nodes
                    })),
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };

                set((state) => ({
                    workflows: state.workflows.map((w) =>
                        w.id === workflowId
                            ? { ...w, tasks: [...w.tasks, newTask], updatedAt: new Date() }
                            : w
                    ),
                }));
                return newTaskId;
            },

            // Node actions
            addNode: (workflowId, taskId, node) => {
                const nodeId = nanoid();
                const newNode: WorkflowNode = { ...node, id: nodeId };

                set((state) => ({
                    workflows: state.workflows.map((w) =>
                        w.id === workflowId
                            ? {
                                ...w,
                                tasks: w.tasks.map((t) =>
                                    t.id === taskId
                                        ? { ...t, nodes: [...t.nodes, newNode], updatedAt: new Date() }
                                        : t
                                ),
                                updatedAt: new Date(),
                            }
                            : w
                    ),
                }));
                return nodeId;
            },

            updateNode: (workflowId, taskId, nodeId, updates) => {
                set((state) => ({
                    workflows: state.workflows.map((w) =>
                        w.id === workflowId
                            ? {
                                ...w,
                                tasks: w.tasks.map((t) =>
                                    t.id === taskId
                                        ? {
                                            ...t,
                                            nodes: t.nodes.map((n) =>
                                                n.id === nodeId ? { ...n, ...updates } : n
                                            ),
                                            updatedAt: new Date(),
                                        }
                                        : t
                                ),
                                updatedAt: new Date(),
                            }
                            : w
                    ),
                }));
            },

            deleteNode: (workflowId, taskId, nodeId) => {
                set((state) => ({
                    workflows: state.workflows.map((w) =>
                        w.id === workflowId
                            ? {
                                ...w,
                                tasks: w.tasks.map((t) =>
                                    t.id === taskId
                                        ? {
                                            ...t,
                                            nodes: t.nodes.filter((n) => n.id !== nodeId),
                                            updatedAt: new Date(),
                                        }
                                        : t
                                ),
                                updatedAt: new Date(),
                            }
                            : w
                    ),
                }));
            },

            connectNodes: (workflowId, taskId, fromNodeId, toNodeId) => {
                // Prevent self-connection
                if (fromNodeId === toNodeId) return;

                set((state) => ({
                    workflows: state.workflows.map((w) =>
                        w.id === workflowId
                            ? {
                                ...w,
                                tasks: w.tasks.map((t) =>
                                    t.id === taskId
                                        ? {
                                            ...t,
                                            nodes: t.nodes.map((n) =>
                                                n.id === fromNodeId && !n.connections.includes(toNodeId)
                                                    ? { ...n, connections: [...n.connections, toNodeId] }
                                                    : n
                                            ),
                                            updatedAt: new Date(),
                                        }
                                        : t
                                ),
                                updatedAt: new Date(),
                            }
                            : w
                    ),
                }));
            },

            disconnectNodes: (workflowId, taskId, fromNodeId, toNodeId) => {
                set((state) => ({
                    workflows: state.workflows.map((w) =>
                        w.id === workflowId
                            ? {
                                ...w,
                                tasks: w.tasks.map((t) =>
                                    t.id === taskId
                                        ? {
                                            ...t,
                                            nodes: t.nodes.map((n) =>
                                                n.id === fromNodeId
                                                    ? {
                                                        ...n,
                                                        connections: n.connections.filter((id) => id !== toNodeId),
                                                    }
                                                    : n
                                            ),
                                            updatedAt: new Date(),
                                        }
                                        : t
                                ),
                                updatedAt: new Date(),
                            }
                            : w
                    ),
                }));
            },

            // Session actions
            startSession: (workflowId) => {
                const workflow = get().workflows.find((w) => w.id === workflowId);
                if (!workflow) return '';

                const code = nanoid(6).toUpperCase();
                const session: Session = {
                    id: nanoid(),
                    code,
                    workflowId,
                    workflowName: workflow.name,
                    startedAt: new Date(),
                    workers: [],
                    assignments: [],
                    terminal: [],
                    standaloneMessages: [], // Initialize standalone messages
                };

                set({ currentSession: session });
                return code;
            },

            endSession: () => {
                const { currentSession } = get();
                if (!currentSession) return;

                const endedSession: Session = {
                    ...currentSession,
                    endedAt: new Date(),
                };

                set((state) => ({
                    currentSession: null,
                    sessionLogs: [...state.sessionLogs, endedSession],
                }));
            },

            addWorkerToSession: (workerName) => {
                const workerId = nanoid();
                const worker: WorkerInfo = {
                    id: workerId,
                    name: workerName,
                    joinedAt: new Date(),
                };

                set((state) => ({
                    currentSession: state.currentSession
                        ? {
                            ...state.currentSession,
                            workers: [...state.currentSession.workers, worker],
                        }
                        : null,
                }));
                return workerId;
            },

            removeWorkerFromSession: (workerId) => {
                set((state) => ({
                    currentSession: state.currentSession
                        ? {
                            ...state.currentSession,
                            workers: state.currentSession.workers.filter((w) => w.id !== workerId),
                        }
                        : null,
                }));
            },

            // Assignment actions
            assignTask: (taskId, workerId) => {
                const { currentSession, workflows } = get();
                if (!currentSession) return '';

                const workflow = workflows.find((w) => w.id === currentSession.workflowId);
                const task = workflow?.tasks.find((t) => t.id === taskId);
                const worker = currentSession.workers.find((w) => w.id === workerId);

                if (!task || !worker) return '';

                const assignmentId = nanoid();
                const assignment: TaskAssignment = {
                    id: assignmentId,
                    taskId,
                    taskName: task.name,
                    workerId,
                    workerName: worker.name,
                    assignedAt: new Date(),
                    status: 'pending',
                    completedNodeIds: [],
                    nodes: task.nodes, // Copy nodes at assignment time
                };

                set((state) => ({
                    currentSession: state.currentSession
                        ? {
                            ...state.currentSession,
                            assignments: [...state.currentSession.assignments, assignment],
                        }
                        : null,
                }));
                return assignmentId;
            },

            updateAssignmentStatus: (assignmentId, status) => {
                set((state) => ({
                    currentSession: state.currentSession
                        ? {
                            ...state.currentSession,
                            assignments: state.currentSession.assignments.map((a) =>
                                a.id === assignmentId
                                    ? {
                                        ...a,
                                        status,
                                        completedAt: status === 'completed' ? new Date() : a.completedAt,
                                    }
                                    : a
                            ),
                        }
                        : null,
                }));
            },

            completeNode: (assignmentId, nodeId) => {
                set((state) => ({
                    currentSession: state.currentSession
                        ? {
                            ...state.currentSession,
                            assignments: state.currentSession.assignments.map((a) => {
                                if (a.id === assignmentId) {
                                    const node = a.nodes.find((n) => n.id === nodeId);
                                    const isEndNode = node?.type === 'end';

                                    return {
                                        ...a,
                                        completedNodeIds: [...a.completedNodeIds, nodeId],
                                        status: isEndNode ? 'completed' : a.status,
                                        completedAt: isEndNode ? new Date() : a.completedAt,
                                    };
                                }
                                return a;
                            }),
                        }
                        : null,
                }));
            },

            setCurrentNode: (assignmentId, nodeId) => {
                set((state) => ({
                    currentSession: state.currentSession
                        ? {
                            ...state.currentSession,
                            assignments: state.currentSession.assignments.map((a) =>
                                a.id === assignmentId ? { ...a, currentNodeId: nodeId } : a
                            ),
                        }
                        : null,
                }));
            },

            // Terminal actions
            pushToTerminal: (workerId, workerName, data) => {
                set((state) => ({
                    currentSession: state.currentSession
                        ? {
                            ...state.currentSession,
                            terminal: [
                                ...state.currentSession.terminal,
                                {
                                    timestamp: new Date(),
                                    workerId,
                                    workerName,
                                    data,
                                },
                            ],
                        }
                        : null,
                }));
            },

            // Worker actions
            joinSession: (sessionCode, workerName) => {
                const { currentSession } = get();
                if (!currentSession || currentSession.code !== sessionCode.toUpperCase()) {
                    return null;
                }

                const workerId = nanoid();
                const worker: WorkerInfo = {
                    id: workerId,
                    name: workerName,
                    joinedAt: new Date(),
                };

                set((state) => ({
                    currentSession: state.currentSession
                        ? {
                            ...state.currentSession,
                            workers: [...state.currentSession.workers, worker],
                        }
                        : null,
                    currentWorker: worker,
                }));

                return worker;
            },

            leaveSession: () => {
                set({ currentWorker: null });
            },

            // Standalone message actions
            sendStandaloneMessage: (workerId, message) => {
                const { currentSession } = get();
                if (!currentSession) return '';

                const worker = currentSession.workers.find((w) => w.id === workerId);
                if (!worker) return '';

                const messageId = nanoid();
                const standaloneMessage = {
                    id: messageId,
                    workerId,
                    workerName: worker.name,
                    message,
                    sentAt: new Date(),
                    read: false,
                };

                set((state) => ({
                    currentSession: state.currentSession
                        ? {
                            ...state.currentSession,
                            standaloneMessages: [...state.currentSession.standaloneMessages, standaloneMessage],
                        }
                        : null,
                }));

                return messageId;
            },

            markMessageRead: (messageId) => {
                set((state) => ({
                    currentSession: state.currentSession
                        ? {
                            ...state.currentSession,
                            standaloneMessages: state.currentSession.standaloneMessages.map((msg) =>
                                msg.id === messageId ? { ...msg, read: true } : msg
                            ),
                        }
                        : null,
                }));
            },

            // Utility functions
            getWorkflow: (id) => {
                return get().workflows.find((w) => w.id === id);
            },

            getTask: (workflowId, taskId) => {
                const workflow = get().workflows.find((w) => w.id === workflowId);
                return workflow?.tasks.find((t) => t.id === taskId);
            },

            getSessionByCode: (code) => {
                const { currentSession } = get();
                if (currentSession?.code === code.toUpperCase()) {
                    return currentSession;
                }
                return null;
            },

            validateTask: (task) => {
                const errors: string[] = [];

                // Check for start node
                const startNodes = task.nodes.filter((n) => n.type === 'start');
                if (startNodes.length === 0) {
                    errors.push('Task must have a start node');
                } else if (startNodes.length > 1) {
                    errors.push('Task can only have one start node');
                }

                // Check for end node
                const endNodes = task.nodes.filter((n) => n.type === 'end');
                if (endNodes.length === 0) {
                    errors.push('Task must have at least one end node');
                }

                // Check if all nodes are connected (path from start to end exists)
                if (startNodes.length === 1 && endNodes.length > 0) {
                    const visited = new Set<string>();
                    const queue = [startNodes[0].id];

                    while (queue.length > 0) {
                        const nodeId = queue.shift()!;
                        if (visited.has(nodeId)) continue;
                        visited.add(nodeId);

                        const node = task.nodes.find((n) => n.id === nodeId);
                        if (node) {
                            queue.push(...node.connections);
                        }
                    }

                    const hasPathToEnd = endNodes.some((endNode) => visited.has(endNode.id));
                    if (!hasPathToEnd) {
                        errors.push('No path from start to end node');
                    }

                    const disconnectedNodes = task.nodes.filter((n) => !visited.has(n.id));
                    if (disconnectedNodes.length > 0) {
                        errors.push(`${disconnectedNodes.length} node(s) are not connected`);
                    }
                }

                return {
                    valid: errors.length === 0,
                    errors,
                };
            },
        }),
        {
            name: 'flow-visualizer-storage',
            partialize: (state) => ({
                workflows: state.workflows,
                sessionLogs: state.sessionLogs,
                currentSession: state.currentSession,
                currentWorker: state.currentWorker, // Persist worker info
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        }
    )
);
