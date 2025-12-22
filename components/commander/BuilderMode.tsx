'use client';

import { useState, useCallback, useMemo, useEffect, memo } from 'react';
import { useStore } from '@/store/useStore';
import { Workflow, WorkflowNode, NodeType, ChecklistItem } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input, TextArea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { nanoid } from 'nanoid';
import ReactFlow, {
    Node,
    Edge,
    addEdge,
    Connection,
    useNodesState,
    useEdgesState,
    Controls,
    Background,
    MiniMap,
    Panel,
    Handle,
    Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import {
    Plus,
    Trash2,
    Save,
    Copy,
    Play,
    StopCircle,
    CheckSquare,
    Clock,
    Info,
    Terminal,
    AlertCircle,
    Edit2,
    Check,
    X,
    GripVertical,
} from 'lucide-react';

interface BuilderModeProps {
    workflow: Workflow;
}

const NOTE_TYPES_META: { type: NodeType; label: string; icon: any; color: string }[] = [
    { type: 'start', label: 'Start', icon: Play, color: '#10b981' },
    { type: 'end', label: 'End', icon: StopCircle, color: '#ef4444' },
    { type: 'checklist', label: 'Checklist', icon: CheckSquare, color: '#3b82f6' },
    { type: 'timer', label: 'Timer', icon: Clock, color: '#f59e0b' },
    { type: 'information', label: 'Information', icon: Info, color: '#8b5cf6' },
    { type: 'push', label: 'Push', icon: Terminal, color: '#06b6d4' },
];

// Custom Node Component
const CustomNode = memo(({ data, selected }: { data: any, selected: boolean }) => {
    const { label, workflowNode } = data;
    const nodeType = NOTE_TYPES_META.find(t => t.type === workflowNode.type);
    const Icon = nodeType?.icon || AlertCircle;
    const color = nodeType?.color || '#666';

    return (
        <div
            className={`min-w-[150px] rounded-lg shadow-lg transition-all duration-200 ${selected ? 'ring-2 ring-primary-500' : ''}`}
            style={{ backgroundColor: '#1e293b', border: `1px solid ${selected ? '#3b82f6' : '#334155'}` }}
        >
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-gray-400" />

            {/* Header */}
            <div
                className="px-3 py-2 rounded-t-lg flex items-center gap-2 text-white"
                style={{ backgroundColor: color }}
            >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-semibold truncate">{label}</span>
                {workflowNode.data.priority && (
                    <div className="ml-auto bg-white/20 rounded-full p-0.5" title="Priority Task">
                        <Check className="w-3 h-3 text-white" />
                    </div>
                )}
            </div>

            {/* Content Preview */}
            <div className="p-3 space-y-2">
                {workflowNode.type === 'checklist' && (
                    <div className="text-xs text-gray-400">
                        <div className="flex items-center gap-1 mb-1">
                            <CheckSquare className="w-3 h-3" />
                            <span>{workflowNode.data.items?.length || 0} items</span>
                        </div>
                        {workflowNode.data.items?.slice(0, 2).map((item: ChecklistItem, i: number) => (
                            <div key={i} className="truncate pl-4 relative">
                                <span className="absolute left-0 top-1 w-1 h-1 bg-gray-500 rounded-full"></span>
                                {item.text}
                            </div>
                        ))}
                        {(workflowNode.data.items?.length || 0) > 2 && (
                            <div className="pl-4 text-gray-500 italic">...</div>
                        )}
                    </div>
                )}

                {workflowNode.type === 'timer' && (
                    <div className="text-xs text-gray-400">
                        <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{workflowNode.data.duration}s</span>
                        </div>
                        <div className="mt-1 text-[10px] uppercase tracking-wider text-gray-500">
                            {workflowNode.data.timerStartType === 'auto' ? 'Auto Start' : 'Manual Start'}
                        </div>
                    </div>
                )}

                {workflowNode.type === 'information' && workflowNode.data.message && (
                    <div className="text-xs text-gray-400 truncate">
                        {workflowNode.data.message}
                    </div>
                )}

                {workflowNode.type === 'push' && workflowNode.data.pushData && (
                    <div className="text-xs text-gray-400 font-mono bg-black/20 p-1 rounded">
                        &gt; {workflowNode.data.pushData}
                    </div>
                )}
            </div>

            <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-gray-400" />
        </div>
    );
});

const nodeTypes = {
    custom: CustomNode,
};

export default function BuilderMode({ workflow }: BuilderModeProps) {
    const [selectedTaskId, setSelectedTaskId] = useState(workflow.tasks[0]?.id || '');
    const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
    const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
    const [newTaskName, setNewTaskName] = useState('');
    const [isEditingTaskName, setIsEditingTaskName] = useState(false);
    const [editedTaskName, setEditedTaskName] = useState('');

    const createTask = useStore((state) => state.createTask);
    const deleteTask = useStore((state) => state.deleteTask);
    const updateTask = useStore((state) => state.updateTask);
    const addNode = useStore((state) => state.addNode);
    const updateNode = useStore((state) => state.updateNode);
    const deleteNode = useStore((state) => state.deleteNode);
    const connectNodes = useStore((state) => state.connectNodes);
    const disconnectNodes = useStore((state) => state.disconnectNodes);
    const validateTask = useStore((state) => state.validateTask);
    const duplicateTask = useStore((state) => state.duplicateTask);

    const selectedTask = workflow.tasks.find((t) => t.id === selectedTaskId);

    // Initialize edited task name when task changes
    useEffect(() => {
        if (selectedTask) {
            setEditedTaskName(selectedTask.name);
        }
    }, [selectedTask?.id]);

    // Keep selectedNode synchronized with store updates
    useEffect(() => {
        if (selectedNode && selectedTask) {
            const freshNode = selectedTask.nodes.find(n => n.id === selectedNode.id);
            if (freshNode && JSON.stringify(freshNode) !== JSON.stringify(selectedNode)) {
                setSelectedNode(freshNode);
            }
        }
    }, [selectedTask?.nodes, selectedNode?.id]);

    // Convert WorkflowNodes to ReactFlow Nodes
    const reactFlowNodes: Node[] = useMemo(
        () =>
            selectedTask?.nodes.map((node) => ({
                id: node.id,
                type: 'custom', // Use custom node type
                position: node.position,
                data: { label: node.data.label, workflowNode: node },
            })) || [],
        [selectedTask?.nodes, selectedNode]
    );

    // Convert connections to ReactFlow Edges
    const reactFlowEdges: Edge[] = useMemo(
        () =>
            selectedTask?.nodes.flatMap((node) =>
                node.connections.map((targetId) => ({
                    id: `${node.id}-${targetId}`,
                    source: node.id,
                    target: targetId,
                    animated: true,
                    style: { stroke: '#3b82f6', strokeWidth: 2 },
                }))
            ) || [],
        [selectedTask?.nodes]
    );

    const [nodes, setNodes, onNodesChange] = useNodesState(reactFlowNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(reactFlowEdges);

    useEffect(() => { setNodes(reactFlowNodes); }, [reactFlowNodes, setNodes]);
    useEffect(() => { setEdges(reactFlowEdges); }, [reactFlowEdges, setEdges]);

    const handleCreateTask = () => {
        if (newTaskName.trim()) {
            const taskId = createTask(workflow.id, newTaskName);
            setSelectedTaskId(taskId);
            setNewTaskName('');
            setShowCreateTaskModal(false);
        }
    };

    const handleSaveTaskName = () => {
        if (selectedTask && editedTaskName.trim() && editedTaskName !== selectedTask.name) {
            updateTask(workflow.id, selectedTask.id, { name: editedTaskName.trim() });
        }
        setIsEditingTaskName(false);
    };

    const handleAddNode = (nodeType: NodeType) => {
        if (!selectedTask) return;

        const newNode: Omit<WorkflowNode, 'id'> = {
            type: nodeType,
            position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
            data: {
                label: NOTE_TYPES_META.find((nt) => nt.type === nodeType)?.label || nodeType,
                priority: false,
                items: [],
                timerStartType: 'manual', // Default
            },
            connections: [],
        };

        const nodeId = addNode(workflow.id, selectedTask.id, newNode);
        setTimeout(() => {
            const addedNode = workflow.tasks
                .find(t => t.id === selectedTask.id)
                ?.nodes.find(n => n.id === nodeId);
            if (addedNode) setSelectedNode(addedNode);
        }, 100);
    };

    const handleNodeClick = useCallback(
        (event: React.MouseEvent, node: Node) => {
            const workflowNode = selectedTask?.nodes.find((n) => n.id === node.id);
            setSelectedNode(workflowNode || null);
        },
        [selectedTask]
    );

    const handleConnect = useCallback(
        (params: Connection) => {
            if (!selectedTask || !params.source || !params.target) return;
            connectNodes(workflow.id, selectedTask.id, params.source, params.target);
        },
        [selectedTask, workflow.id, connectNodes]
    );

    const handleEdgesChange = useCallback(
        (changes: any[]) => {
            onEdgesChange(changes);
            changes.forEach((change) => {
                if (change.type === 'remove' && selectedTask) {
                    const edge = edges.find((e) => e.id === change.id);
                    if (edge) disconnectNodes(workflow.id, selectedTask.id, edge.source, edge.target);
                }
            });
        },
        [onEdgesChange, edges, selectedTask, workflow.id, disconnectNodes]
    );

    const handleNodeDragStop = useCallback(
        (event: React.MouseEvent, node: Node) => {
            if (!selectedTask) return;
            updateNode(workflow.id, selectedTask.id, node.id, { position: node.position });
        },
        [selectedTask, workflow.id, updateNode]
    );

    const handleDeleteNode = useCallback(() => {
        if (!selectedTask || !selectedNode) return;
        if (confirm(`Delete node "${selectedNode.data.label}"?`)) {
            deleteNode(workflow.id, selectedTask.id, selectedNode.id);
            setSelectedNode(null);
        }
    }, [selectedTask, selectedNode, workflow.id, deleteNode]);

    const handleDuplicateTask = () => {
        if (!selectedTask) return;
        const newName = prompt('Enter name for duplicated task:', `${selectedTask.name} (Copy)`);
        if (newName) {
            const newId = duplicateTask(workflow.id, selectedTask.id, newName);
            setSelectedTaskId(newId);
        }
    };

    // Helper for Checklist Items
    const addChecklistItem = () => {
        if (!selectedTask || !selectedNode) return;
        const currentItems = selectedNode.data.items || [];
        const newItems = [...currentItems, { id: nanoid(), text: '', completed: false }];
        updateNode(workflow.id, selectedTask.id, selectedNode.id, {
            data: { ...selectedNode.data, items: newItems },
        });
    };

    const updateChecklistItem = (itemId: string, text: string) => {
        if (!selectedTask || !selectedNode) return;
        const currentItems = selectedNode.data.items || [];
        const newItems = currentItems.map(item => item.id === itemId ? { ...item, text } : item);
        updateNode(workflow.id, selectedTask.id, selectedNode.id, {
            data: { ...selectedNode.data, items: newItems },
        });
    };

    const removeChecklistItem = (itemId: string) => {
        if (!selectedTask || !selectedNode) return;
        const currentItems = selectedNode.data.items || [];
        const newItems = currentItems.filter(item => item.id !== itemId);
        updateNode(workflow.id, selectedTask.id, selectedNode.id, {
            data: { ...selectedNode.data, items: newItems },
        });
    };

    const validation = selectedTask ? validateTask(selectedTask) : { valid: false, errors: [] };

    return (
        <div className="h-[calc(100vh-80px)] flex bg-gray-950 text-white">
            {/* Left Panel - Task List */}
            <div className="w-64 bg-gray-900 border-r border-gray-800 p-4 overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-200">Tasks</h3>
                    <button
                        onClick={() => setShowCreateTaskModal(true)}
                        className="p-1 hover:bg-gray-800 rounded text-gray-400"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
                <div className="space-y-2">
                    {workflow.tasks.map((task) => (
                        <button
                            key={task.id}
                            onClick={() => setSelectedTaskId(task.id)}
                            className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${selectedTaskId === task.id
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-800/50 hover:bg-gray-800 text-gray-300'
                                }`}
                        >
                            <div className="font-medium text-sm truncate">{task.name}</div>
                            <div className={`text-xs ${selectedTaskId === task.id ? 'text-white/70' : 'text-gray-500'}`}>
                                {task.nodes.length} nodes
                            </div>
                        </button>
                    ))}
                </div>
                {selectedTask && (
                    <div className="mt-4 pt-4 border-t border-gray-800 space-y-2">
                        <Button variant="outline" size="sm" onClick={handleDuplicateTask} className="w-full">
                            <Copy className="w-3 h-3 mr-2" />
                            Duplicate
                        </Button>
                        <Button
                            variant="danger"
                            size="sm"
                            onClick={() => {
                                if (confirm('Delete this task?')) {
                                    deleteTask(workflow.id, selectedTask.id);
                                    setSelectedTaskId(workflow.tasks[0]?.id || '');
                                }
                            }}
                            className="w-full"
                        >
                            <Trash2 className="w-3 h-3 mr-2" />
                            Delete Task
                        </Button>
                    </div>
                )}
            </div>

            {/* Middle Panel - Canvas */}
            <div className="flex-1 relative bg-gray-950">
                {selectedTask ? (
                    <>
                        <div className="absolute top-4 left-4 z-10 flex items-center gap-4 bg-gray-900/80 p-2 rounded-lg border border-gray-800 backdrop-blur">
                            {isEditingTaskName ? (
                                <div className="flex items-center gap-2">
                                    <Input
                                        value={editedTaskName}
                                        onChange={(e) => setEditedTaskName(e.target.value)}
                                        className="h-8 w-48 bg-gray-950 border-gray-700"
                                        autoFocus
                                    />
                                    <Button size="sm" onClick={handleSaveTaskName}>Save</Button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <h2 className="text-xl font-bold">{selectedTask.name}</h2>
                                    <button
                                        onClick={() => setIsEditingTaskName(true)}
                                        className="p-1 hover:bg-gray-800 rounded text-gray-400"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                            <div className="w-px h-6 bg-gray-700" />
                            <div className="flex items-center gap-2 text-sm">
                                {validation.valid ? (
                                    <span className="text-green-400 flex items-center gap-1">
                                        <Check className="w-4 h-4" /> Valid
                                    </span>
                                ) : (
                                    <span className="text-red-400 flex items-center gap-1" title={validation.errors.join('\n')}>
                                        <AlertCircle className="w-4 h-4" />
                                        {validation.errors.length} Issues
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="absolute top-4 right-4 z-10 bg-gray-900/90 p-3 rounded-lg border border-gray-800 backdrop-blur shadow-xl">
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1">Add Node</h3>
                            <div className="grid grid-cols-1 gap-1">
                                {NOTE_TYPES_META.map((type) => (
                                    <button
                                        key={type.type}
                                        onClick={() => handleAddNode(type.type)}
                                        className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/10 transition-colors text-sm text-gray-200 text-left min-w-[140px]"
                                        title={`Add ${type.label}`}
                                    >
                                        <type.icon className="w-4 h-4 shrink-0" style={{ color: type.color }} />
                                        <span>{type.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <ReactFlow
                            nodes={nodes}
                            edges={edges}
                            onNodesChange={onNodesChange}
                            onEdgesChange={handleEdgesChange}
                            onConnect={handleConnect}
                            onNodeDragStop={handleNodeDragStop}
                            onNodeClick={handleNodeClick}
                            nodeTypes={nodeTypes}
                            fitView
                            className="bg-gray-950"
                        >
                            <Background color="#334155" gap={16} />
                            <Controls className="bg-gray-800 border-gray-700 fill-gray-100" />
                            <MiniMap className="bg-gray-900 border-gray-800" maskColor="rgba(30, 41, 59, 0.8)" />
                        </ReactFlow>
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        Select or create a task to start building
                    </div>
                )}
            </div>

            {/* Right Panel - Properties */}
            {selectedNode && selectedTask && (
                <div className="w-80 bg-gray-900 border-l border-gray-800 p-4 overflow-y-auto">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-lg">Properties</h3>
                        <Button variant="danger" size="sm" onClick={handleDeleteNode}>
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <Input
                                label="Label"
                                value={selectedNode.data.label}
                                onChange={(e) => {
                                    updateNode(workflow.id, selectedTask.id, selectedNode.id, {
                                        data: { ...selectedNode.data, label: e.target.value },
                                    });
                                }}
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="priority"
                                checked={selectedNode.data.priority || false}
                                onChange={(e) => {
                                    updateNode(workflow.id, selectedTask.id, selectedNode.id, {
                                        data: { ...selectedNode.data, priority: e.target.checked },
                                    });
                                }}
                                className="rounded border-gray-700 bg-gray-800 text-primary-500 focus:ring-primary-500"
                            />
                            <label htmlFor="priority" className="text-sm font-medium text-gray-300">
                                High Priority
                            </label>
                        </div>

                        {selectedNode.type === 'checklist' && (
                            <div className="space-y-3">
                                <label className="block text-sm font-medium text-gray-300">Checklist Items</label>
                                <div className="space-y-2">
                                    {(selectedNode.data.items || []).map((item) => (
                                        <div key={item.id} className="flex gap-2 items-center">
                                            <div className="flex items-center h-10 px-2 bg-gray-800 rounded border border-gray-700" title="Required">
                                                <input
                                                    type="checkbox"
                                                    checked={item.required || false}
                                                    onChange={(e) => {
                                                        const newItems = (selectedNode.data.items || []).map(i =>
                                                            i.id === item.id ? { ...i, required: e.target.checked } : i
                                                        );
                                                        updateNode(workflow.id, selectedTask.id, selectedNode.id, {
                                                            data: { ...selectedNode.data, items: newItems },
                                                        });
                                                    }}
                                                    className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-500 focus:ring-primary-500 cursor-pointer"
                                                />
                                            </div>
                                            <Input
                                                value={item.text}
                                                onChange={(e) => updateChecklistItem(item.id, e.target.value)}
                                                placeholder="Task item..."
                                                className="flex-1"
                                            />
                                            <button
                                                onClick={() => removeChecklistItem(item.id)}
                                                className="p-2 text-gray-500 hover:text-red-400"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={addChecklistItem}
                                        className="w-full"
                                    >
                                        <Plus className="w-3 h-3 mr-2" />
                                        Add Item
                                    </Button>
                                </div>
                            </div>
                        )}

                        {selectedNode.type === 'timer' && (
                            <div className="space-y-4">
                                <div>
                                    <Input
                                        type="number"
                                        label="Duration (seconds)"
                                        value={selectedNode.data.duration || 60}
                                        onChange={(e) => {
                                            updateNode(workflow.id, selectedTask.id, selectedNode.id, {
                                                data: { ...selectedNode.data, duration: parseInt(e.target.value) || 0 },
                                            });
                                        }}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Start Type</label>
                                    <select
                                        value={selectedNode.data.timerStartType || 'manual'}
                                        onChange={(e) => {
                                            updateNode(workflow.id, selectedTask.id, selectedNode.id, {
                                                data: { ...selectedNode.data, timerStartType: e.target.value as 'manual' | 'auto' },
                                            });
                                        }}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                                    >
                                        <option value="manual">Manual Start (Worker clicks)</option>
                                        <option value="auto">Auto Start (When visible)</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {selectedNode.type === 'information' && (
                            <TextArea
                                label="Message"
                                value={selectedNode.data.message || ''}
                                onChange={(e) => {
                                    updateNode(workflow.id, selectedTask.id, selectedNode.id, {
                                        data: { ...selectedNode.data, message: e.target.value },
                                    });
                                }}
                                rows={6}
                            />
                        )}

                        {selectedNode.type === 'push' && (
                            <Input
                                label="Data to Push"
                                value={selectedNode.data.pushData || ''}
                                onChange={(e) => {
                                    updateNode(workflow.id, selectedTask.id, selectedNode.id, {
                                        data: { ...selectedNode.data, pushData: e.target.value },
                                    });
                                }}
                                placeholder="Value to push..."
                            />
                        )}
                    </div>
                </div>
            )}

            {/* Create Task Modal */}
            <Modal
                isOpen={showCreateTaskModal}
                onClose={() => setShowCreateTaskModal(false)}
                title="Create New Task"
                size="sm"
            >
                <div className="space-y-4">
                    <Input
                        label="Task Name"
                        placeholder="Enter task name"
                        value={newTaskName}
                        onChange={(e) => setNewTaskName(e.target.value)}
                        autoFocus
                    />
                    <div className="flex justify-end gap-3">
                        <Button variant="ghost" onClick={() => setShowCreateTaskModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleCreateTask} disabled={!newTaskName.trim()}>
                            Create Task
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
