'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { Workflow } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import {
    Play,
    StopCircle,
    UserPlus,
    Plus,
    Clock,
    CheckCircle2,
    Circle,
    Loader2,
    X,
    List,
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

interface CommandingModeProps {
    workflow: Workflow;
}

export default function CommandingMode({ workflow }: CommandingModeProps) {
    const currentSession = useStore((state) => state.currentSession);
    const startSession = useStore((state) => state.startSession);
    const endSession = useStore((state) => state.endSession);
    const addWorkerToSession = useStore((state) => state.addWorkerToSession);
    const removeWorkerFromSession = useStore((state) => state.removeWorkerFromSession);
    const assignTask = useStore((state) => state.assignTask);

    const [showAddWorkerModal, setShowAddWorkerModal] = useState(false);
    const [workerName, setWorkerName] = useState('');
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState('');
    const [selectedWorker, setSelectedWorker] = useState('');
    const [currentTime, setCurrentTime] = useState(new Date());

    // Update current time every second
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleStartSession = () => {
        startSession(workflow.id);
    };

    const handleEndSession = () => {
        if (confirm('Are you sure you want to end this session?')) {
            endSession();
        }
    };

    const handleAddWorker = () => {
        if (workerName.trim()) {
            addWorkerToSession(workerName);
            setWorkerName('');
            setShowAddWorkerModal(false);
        }
    };

    const handleRemoveWorker = (workerId: string, workerName: string) => {
        if (confirm(`Remove ${workerName} from session?`)) {
            removeWorkerFromSession(workerId);
        }
    };

    const handleAssignTask = () => {
        if (selectedTask && selectedWorker) {
            assignTask(selectedTask, selectedWorker);
            setSelectedTask('');
            setSelectedWorker('');
            setShowAssignModal(false);
        }
    };

    const isActiveSession = currentSession && currentSession.workflowId === workflow.id;

    // Split assignments into active and completed
    const activeAssignments = currentSession?.assignments.filter(a => a.status !== 'completed') || [];
    const completedAssignments = currentSession?.assignments.filter(a => a.status === 'completed') || [];

    // Calculate time elapsed
    const timeElapsed = isActiveSession
        ? Math.floor((currentTime.getTime() - new Date(currentSession.startedAt).getTime()) / 1000)
        : 0;
    const hours = Math.floor(timeElapsed / 3600);
    const minutes = Math.floor((timeElapsed % 3600) / 60);
    const seconds = timeElapsed % 60;

    return (
        <div className="h-[calc(100vh-80px)] overflow-y-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Session Control */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Session Control</CardTitle>
                            <div className="flex items-center gap-4">
                                {isActiveSession && (
                                    <div className="flex items-center gap-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Clock className="w-4 h-4 text-primary-400" />
                                            <span className="font-mono">
                                                {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                                            </span>
                                        </div>
                                        <div className="text-gray-400">
                                            {format(currentTime, 'HH:mm:ss')}
                                        </div>
                                    </div>
                                )}
                                {isActiveSession ? (
                                    <Button variant="danger" onClick={handleEndSession}>
                                        <StopCircle className="w-4 h-4 mr-2" />
                                        End Session
                                    </Button>
                                ) : (
                                    <Button onClick={handleStartSession}>
                                        <Play className="w-4 h-4 mr-2" />
                                        Start Session
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardHeader>
                    {isActiveSession && (
                        <CardBody>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="glass rounded-lg p-4">
                                    <div className="text-sm text-gray-400 mb-1">Session Code</div>
                                    <div className="text-2xl font-bold text-primary-400 font-mono">
                                        {currentSession.code}
                                    </div>
                                </div>
                                <div className="glass rounded-lg p-4">
                                    <div className="text-sm text-gray-400 mb-1">Workers</div>
                                    <div className="text-2xl font-bold">{currentSession.workers.length}</div>
                                </div>
                                <div className="glass rounded-lg p-4">
                                    <div className="text-sm text-gray-400 mb-1">Tasks</div>
                                    <div className="text-2xl font-bold">
                                        {activeAssignments.length} active, {completedAssignments.length} done
                                    </div>
                                </div>
                            </div>
                        </CardBody>
                    )}
                </Card>

                {/* Available Tasks in Workflow */}
                {!isActiveSession && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <List className="w-5 h-5" />
                                <CardTitle>Available Tasks ({workflow.tasks.length})</CardTitle>
                            </div>
                        </CardHeader>
                        <CardBody>
                            {workflow.tasks.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    No tasks in this workflow. Switch to Builder mode to create tasks.
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {workflow.tasks.map((task) => (
                                        <div key={task.id} className="glass rounded-lg p-4">
                                            <div className="font-medium mb-2">{task.name}</div>
                                            <div className="text-xs text-gray-400">
                                                {task.nodes.length} nodes
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardBody>
                    </Card>
                )}

                {isActiveSession && (
                    <>
                        {/* Workers Management */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle>Workers ({currentSession.workers.length})</CardTitle>
                                    <Button size="sm" onClick={() => setShowAddWorkerModal(true)}>
                                        <UserPlus className="w-4 h-4 mr-2" />
                                        Add Worker
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardBody>
                                {currentSession.workers.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500">
                                        No workers yet. Add workers to start assigning tasks.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {currentSession.workers.map((worker) => (
                                            <div
                                                key={worker.id}
                                                className="glass rounded-lg p-4 flex items-center justify-between"
                                            >
                                                <div>
                                                    <div className="font-medium">{worker.name}</div>
                                                    <div className="text-xs text-gray-500">
                                                        Joined {formatDistanceToNow(new Date(worker.joinedAt), { addSuffix: true })}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse-soft" />
                                                    <button
                                                        onClick={() => handleRemoveWorker(worker.id, worker.name)}
                                                        className="p-1 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardBody>
                        </Card>

                        {/* Active Tasks Timeline */}
                        {activeAssignments.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <CardTitle>Active Tasks ({activeAssignments.length})</CardTitle>
                                        <Button
                                            size="sm"
                                            onClick={() => setShowAssignModal(true)}
                                            disabled={workflow.tasks.length === 0 || currentSession.workers.length === 0}
                                        >
                                            <Plus className="w-4 h-4 mr-2" />
                                            Assign Task
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardBody>
                                    <div className="space-y-4">
                                        {activeAssignments.map((assignment, index) => (
                                            <div key={assignment.id} className="flex gap-4 items-start animate-slide-in" style={{ animationDelay: `${index * 0.05}s` }}>
                                                <div className="flex flex-col items-center">
                                                    <div className={`timeline-dot ${assignment.status === 'in-progress' ? 'bg-blue-500' : 'bg-yellow-500'}`} />
                                                    {index < activeAssignments.length - 1 && (
                                                        <div className="timeline-line flex-1 min-h-[60px]" />
                                                    )}
                                                </div>
                                                <div className="flex-1 glass rounded-lg p-4">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div>
                                                            <h4 className="font-semibold">{assignment.taskName}</h4>
                                                            <p className="text-sm text-gray-400">
                                                                Assigned to {assignment.workerName}
                                                            </p>
                                                        </div>
                                                        <Badge variant={assignment.status}>
                                                            {assignment.status === 'in-progress' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                                            {assignment.status === 'pending' && <Circle className="w-3 h-3 mr-1" />}
                                                            {assignment.status.replace('-', ' ')}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />
                                                            Assigned {formatDistanceToNow(new Date(assignment.assignedAt), { addSuffix: true })}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardBody>
                            </Card>
                        )}

                        {/* Completed Tasks */}
                        {completedAssignments.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Completed Tasks ({completedAssignments.length})</CardTitle>
                                </CardHeader>
                                <CardBody>
                                    <div className="space-y-4">
                                        {completedAssignments.map((assignment, index) => (
                                            <div key={assignment.id} className="flex gap-4 items-start" style={{ animationDelay: `${index * 0.05}s` }}>
                                                <div className="flex flex-col items-center">
                                                    <div className="timeline-dot bg-green-500" />
                                                    {index < completedAssignments.length - 1 && (
                                                        <div className="timeline-line flex-1 min-h-[60px]" />
                                                    )}
                                                </div>
                                                <div className="flex-1 glass rounded-lg p-4 opacity-75">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div>
                                                            <h4 className="font-semibold">{assignment.taskName}</h4>
                                                            <p className="text-sm text-gray-400">
                                                                Completed by {assignment.workerName}
                                                            </p>
                                                        </div>
                                                        <Badge variant="completed">
                                                            <CheckCircle2 className="w-3 h-3 mr-1" />
                                                            completed
                                                        </Badge>
                                                    </div>
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                                        <span>Assigned {formatDistanceToNow(new Date(assignment.assignedAt), { addSuffix: true })}</span>
                                                        {assignment.completedAt && (
                                                            <span className="text-green-400">
                                                                Completed {formatDistanceToNow(new Date(assignment.completedAt), { addSuffix: true })},
                                                                at {format(new Date(assignment.completedAt), 'HH:mm:ss')}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardBody>
                            </Card>
                        )}

                        {/* Empty state for no assignments */}
                        {activeAssignments.length === 0 && completedAssignments.length === 0 && (
                            <Card>
                                <CardBody className="text-center py-12">
                                    <Plus className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                                    <h3 className="text-xl font-semibold mb-2">No Tasks Assigned Yet</h3>
                                    <p className="text-gray-400 mb-6">Click "Assign Task" to get started</p>
                                    <Button
                                        onClick={() => setShowAssignModal(true)}
                                        disabled={workflow.tasks.length === 0 || currentSession.workers.length === 0}
                                        size="lg"
                                    >
                                        <Plus className="w-5 h-5 mr-2" />
                                        Assign First Task
                                    </Button>
                                </CardBody>
                            </Card>
                        )}
                    </>
                )}

                {!isActiveSession && (
                    <Card>
                        <CardBody className="text-center py-12">
                            <Play className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">No Active Session</h3>
                            <p className="text-gray-400 mb-6">Start a session to begin assigning tasks to workers</p>
                            <Button onClick={handleStartSession} size="lg">
                                <Play className="w-5 h-5 mr-2" />
                                Start New Session
                            </Button>
                        </CardBody>
                    </Card>
                )}
            </div>

            {/* Add Worker Modal */}
            <Modal
                isOpen={showAddWorkerModal}
                onClose={() => setShowAddWorkerModal(false)}
                title="Add Worker to Session"
                size="sm"
            >
                <div className="space-y-4">
                    <Input
                        label="Worker Name"
                        placeholder="Enter worker name"
                        value={workerName}
                        onChange={(e) => setWorkerName(e.target.value)}
                        autoFocus
                    />
                    <div className="flex justify-end gap-3">
                        <Button variant="ghost" onClick={() => setShowAddWorkerModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddWorker} disabled={!workerName.trim()}>
                            Add Worker
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Assign Task Modal */}
            <Modal
                isOpen={showAssignModal}
                onClose={() => setShowAssignModal(false)}
                title="Assign Task"
                size="sm"
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Select Task</label>
                        <select
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white"
                            value={selectedTask}
                            onChange={(e) => setSelectedTask(e.target.value)}
                        >
                            <option value="">Choose a task...</option>
                            {workflow.tasks.map((task) => (
                                <option key={task.id} value={task.id}>
                                    {task.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Select Worker</label>
                        <select
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white"
                            value={selectedWorker}
                            onChange={(e) => setSelectedWorker(e.target.value)}
                        >
                            <option value="">Choose a worker...</option>
                            {isActiveSession &&
                                currentSession.workers.map((worker) => (
                                    <option key={worker.id} value={worker.id}>
                                        {worker.name}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <div className="flex justify-end gap-3">
                        <Button variant="ghost" onClick={() => setShowAssignModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAssignTask} disabled={!selectedTask || !selectedWorker}>
                            Assign Task
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
