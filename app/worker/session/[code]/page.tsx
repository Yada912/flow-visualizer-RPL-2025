'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { useParams, useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { User, Terminal as TerminalIcon, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import TaskExecutor from '@/components/worker/TaskExecutor';
import CurrentTime from '@/components/ui/CurrentTime';

export default function WorkerSessionPage() {
    const params = useParams();
    const router = useRouter();
    const sessionCode = params.code as string;

    const currentSession = useStore((state) => state.currentSession);
    const currentWorker = useStore((state) => state.currentWorker);
    const hasHydrated = useStore((state) => state.hasHydrated);
    const [showTerminal, setShowTerminal] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Redirect to worker portal if not logged in
    useEffect(() => {
        if (mounted && hasHydrated && !currentWorker) {
            router.push('/worker');
        }
    }, [mounted, hasHydrated, currentWorker, router]);

    if (!mounted || !hasHydrated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    // Check session exists and matches
    if (!currentSession || currentSession.code !== sessionCode.toUpperCase()) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">Session not found</h2>
                    <Button onClick={() => router.push('/worker')}>Back to Worker Portal</Button>
                </div>
            </div>
        );
    }

    // Show loading while redirecting
    if (!currentWorker) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">Redirecting...</h2>
                </div>
            </div>
        );
    }

    const myAssignments = currentSession.assignments.filter(
        (a) => a.workerId === currentWorker.id
    );

    const activeAssignments = myAssignments.filter((a) => a.status !== 'completed');
    const completedAssignments = myAssignments.filter((a) => a.status === 'completed');

    // Separate priority and normal assignments
    const priorityAssignments = activeAssignments.filter((a) =>
        a.nodes.some((n) => n.data.priority)
    );
    const normalAssignments = activeAssignments.filter(
        (a) => !a.nodes.some((n) => n.data.priority)
    );

    return (
        <div className="min-h-screen flex flex-col bg-gray-950">
            {/* Header */}
            <header className="glass-strong border-b border-white/10 p-4">
                <div className="max-w-full mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <User className="w-5 h-5 text-primary-400" />
                            <span className="font-semibold">{currentWorker.name}</span>
                        </div>
                        <CurrentTime />
                        <div className="flex items-center gap-2 text-gray-400">
                            <span className="text-sm">
                                Session started{' '}
                                {formatDistanceToNow(new Date(currentSession.startedAt), { addSuffix: true })}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm" onClick={() => setShowTerminal(true)}>
                            <TerminalIcon className="w-4 h-4 mr-2" />
                            Terminal ({currentSession.terminal.length})
                        </Button>
                        <div className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-green-400" />
                            <span>
                                {completedAssignments.length} / {myAssignments.length} tasks completed
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-6">
                {activeAssignments.length === 0 ? (
                    <div className="max-w-2xl mx-auto text-center py-20">
                        <div className="glass-strong rounded-2xl p-12">
                            <CheckCircle2 className="w-20 h-20 text-green-400 mx-auto mb-6" />
                            <h2 className="text-3xl font-bold mb-4">All caught up!</h2>
                            <p className="text-gray-400 mb-6">
                                {completedAssignments.length > 0
                                    ? `You've completed ${completedAssignments.length} task${completedAssignments.length !== 1 ? 's' : ''}. Great work!`
                                    : 'No tasks assigned yet. Waiting for assignments...'}
                            </p>
                            {completedAssignments.length > 0 && (
                                <div className="text-left mt-8">
                                    <h3 className="text-lg font-semibold mb-4">Completed Tasks:</h3>
                                    <div className="space-y-2">
                                        {completedAssignments.map((assignment) => (
                                            <div
                                                key={assignment.id}
                                                className="glass rounded-lg p-4 flex items-center justify-between"
                                            >
                                                <span>{assignment.taskName}</span>
                                                <CheckCircle2 className="w-5 h-5 text-green-400" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Priority Tasks */}
                        {priorityAssignments.length > 0 && (
                            <div>
                                <h2 className="text-xl font-bold mb-4 text-primary-400">Priority Tasks</h2>
                                <div
                                    className={`grid gap-6 ${priorityAssignments.length === 1
                                        ? 'grid-cols-1 max-w-4xl mx-auto'
                                        : 'grid-cols-2'
                                        }`}
                                >
                                    {priorityAssignments.slice(0, 2).map((assignment) => (
                                        <Card key={assignment.id} className="animate-scale-in">
                                            <CardBody className="p-6">
                                                <TaskExecutor assignment={assignment} />
                                            </CardBody>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Normal Tasks */}
                        {normalAssignments.length > 0 && (
                            <div>
                                {priorityAssignments.length > 0 && (
                                    <h2 className="text-xl font-bold mb-4 text-gray-400">Other Tasks</h2>
                                )}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {normalAssignments.map((assignment, index) => (
                                        <Card key={assignment.id} className="animate-slide-in" style={{ animationDelay: `${index * 0.05}s` }}>
                                            <CardBody className="p-4">
                                                <TaskExecutor assignment={assignment} compact />
                                            </CardBody>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Terminal Modal */}
            <Modal
                isOpen={showTerminal}
                onClose={() => setShowTerminal(false)}
                title="Session Terminal"
                size="lg"
            >
                <div className="bg-gray-950 rounded-lg p-4 font-mono text-sm max-h-96 overflow-y-auto">
                    {currentSession.terminal.length === 0 ? (
                        <div className="text-gray-500 text-center py-8">No terminal output yet</div>
                    ) : (
                        <div className="space-y-2">
                            {currentSession.terminal.map((entry, index) => (
                                <div key={index} className="border-b border-gray-800 pb-2">
                                    <div className="text-gray-500 text-xs mb-1">
                                        [{new Date(entry.timestamp).toLocaleTimeString()}] {entry.workerName}
                                    </div>
                                    <div className="text-green-400">{entry.data}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
}
