'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { TaskAssignment, WorkflowNode } from '@/types';
import ChecklistExecutor from './nodes/ChecklistExecutor';
import TimerExecutor from './nodes/TimerExecutor';
import InformationExecutor from './nodes/InformationExecutor';
import PushExecutor from './nodes/PushExecutor';
import StartExecutor from './nodes/StartExecutor';
import EndExecutor from './nodes/EndExecutor';

interface TaskExecutorProps {
    assignment: TaskAssignment;
    compact?: boolean;
}

export default function TaskExecutor({ assignment, compact = false }: TaskExecutorProps) {
    const updateAssignmentStatus = useStore((state) => state.updateAssignmentStatus);
    const completeNode = useStore((state) => state.completeNode);

    const calculateActiveNodes = () => {
        const completed = new Set(assignment.completedNodeIds || []);
        const startNode = assignment.nodes.find((n) => n.type === 'start');

        if (!startNode) return [];

        // If start node is not completed, it's the only active node
        if (!completed.has(startNode.id)) return [startNode.id];

        // Otherwise, traverse to find active nodes
        const active = new Set<string>();
        const queue = [startNode.id];
        const visited = new Set<string>([startNode.id]);

        while (queue.length > 0) {
            const nodeId = queue.shift()!;
            const node = assignment.nodes.find(n => n.id === nodeId);

            if (!node) continue;

            // If this node is completed, check its connections
            if (completed.has(nodeId)) {
                node.connections.forEach(targetId => {
                    const targetNode = assignment.nodes.find(n => n.id === targetId);
                    if (!targetNode) return;

                    // Check if all parents of target are completed
                    const parents = assignment.nodes.filter(n => n.connections.includes(targetId));
                    const allParentsCompleted = parents.every(p => completed.has(p.id));

                    if (allParentsCompleted && !completed.has(targetId)) {
                        active.add(targetId);
                    }

                    if (!visited.has(targetId)) {
                        visited.add(targetId);
                        queue.push(targetId);
                    }
                });
            }
        }

        return Array.from(active);
    };

    const [activeNodeIds, setActiveNodeIds] = useState<string[]>([]);
    const [completedNodeIds, setCompletedNodeIds] = useState<Set<string>>(
        new Set(assignment.completedNodeIds || [])
    );

    // Initialize active nodes on mount and when completedNodeIds change
    useEffect(() => {
        const calculatedActive = calculateActiveNodes();
        if (calculatedActive.length > 0) {
            setActiveNodeIds(calculatedActive);
        } else if (assignment.status === 'pending') {
            const startNode = assignment.nodes.find((n) => n.type === 'start');
            if (startNode) {
                setActiveNodeIds([startNode.id]);
                updateAssignmentStatus(assignment.id, 'in-progress');
            }
        }
    }, [assignment.completedNodeIds]);

    const handleNodeComplete = (nodeId: string) => {
        // Mark node as completed
        completeNode(assignment.id, nodeId);
        // The useEffect will handle updating active nodes based on the new state
    };

    // Get active nodes that should be rendered
    const activeNodes = assignment.nodes.filter((n) => activeNodeIds.includes(n.id));

    // Calculate progress
    const totalNodes = assignment.nodes.length;
    const completedCount = completedNodeIds.size;
    const progress = totalNodes > 0 ? (completedCount / totalNodes) * 100 : 0;

    if (activeNodes.length === 0 && completedCount === 0) {
        return (
            <div className="text-center py-8 text-gray-400">
                Loading task...
            </div>
        );
    }

    if (activeNodes.length === 0 && completedCount > 0) {
        return (
            <div className="text-center py-8 text-gray-400">
                Task completed!
            </div>
        );
    }

    const NodeExecutor = ({ node }: { node: WorkflowNode }) => {
        switch (node.type) {
            case 'start':
                return <StartExecutor node={node} onComplete={() => handleNodeComplete(node.id)} />;
            case 'checklist':
                return <ChecklistExecutor node={node} onComplete={() => handleNodeComplete(node.id)} />;
            case 'timer':
                return <TimerExecutor node={node} onComplete={() => handleNodeComplete(node.id)} />;
            case 'information':
                return <InformationExecutor node={node} onComplete={() => handleNodeComplete(node.id)} />;
            case 'push':
                return (
                    <PushExecutor
                        node={node}
                        workerId={assignment.workerId}
                        workerName={assignment.workerName}
                        onComplete={() => handleNodeComplete(node.id)}
                    />
                );
            case 'end':
                return <EndExecutor node={node} onComplete={() => handleNodeComplete(node.id)} />;
            default:
                return null;
        }
    };

    return (
        <div className="space-y-4 h-full flex flex-col">
            {/* Task Header */}
            <div className="border-b border-white/10 pb-3 flex-shrink-0">
                <h3 className={`font-bold ${compact ? 'text-base' : 'text-2xl'}`}>
                    {assignment.taskName}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 bg-gray-800 rounded-full h-2">
                        <div
                            className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <span className="text-xs text-gray-400">
                        {completedCount} / {totalNodes}
                    </span>
                </div>
            </div>

            {/* Active Nodes - Parallel Execution */}
            <div className="flex-1 overflow-y-auto">
                {activeNodes.length === 1 ? (
                    // Single active node - full width
                    <div className="h-full">
                        <NodeExecutor node={activeNodes[0]} />
                    </div>
                ) : activeNodes.length === 2 ? (
                    // Two active nodes - side by side
                    <div className="grid grid-cols-2 gap-4 h-full">
                        {activeNodes.map((node) => (
                            <div key={node.id} className="glass-strong rounded-lg p-4">
                                <NodeExecutor node={node} />
                            </div>
                        ))}
                    </div>
                ) : (
                    // Multiple nodes - grid layout
                    <div className={`grid ${activeNodes.length > 2 ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
                        {activeNodes.map((node) => (
                            <div key={node.id} className="glass-strong rounded-lg p-4">
                                <NodeExecutor node={node} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
