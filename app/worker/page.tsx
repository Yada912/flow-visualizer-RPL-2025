'use client';

import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';

export default function WorkerPage() {
    const router = useRouter();
    const sessionLogs = useStore((state) => state.sessionLogs);
    const currentWorker = useStore((state) => state.currentWorker);
    const joinSession = useStore((state) => state.joinSession);

    const [sessionCode, setSessionCode] = useState('');
    const [workerName, setWorkerName] = useState('');
    const [error, setError] = useState('');

    const handleJoinSession = () => {
        setError('');
        if (!sessionCode.trim() || !workerName.trim()) {
            setError('Please enter both session code and your name');
            return;
        }

        const worker = joinSession(sessionCode, workerName);
        if (worker) {
            router.push(`/worker/session/${sessionCode.toUpperCase()}`);
        } else {
            setError('Invalid session code. Please check and try again.');
        }
    };

    return (
        <div className="min-h-screen p-8">
            {/* Background effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-accent-500 opacity-10 rounded-full blur-3xl animate-pulse-soft" />
            </div>

            <div className="relative z-10 max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <Link href="/" className="inline-flex items-center text-gray-400 hover:text-white mb-4 transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Home
                    </Link>
                    <h1 className="text-4xl font-bold text-gradient">Worker Portal</h1>
                    <p className="text-gray-400 mt-2">Join a session and complete assigned tasks</p>
                </div>

                {/* Join Session Card */}
                <Card className="mb-8 animate-slide-in">
                    <CardHeader>
                        <CardTitle>Join Work Session</CardTitle>
                    </CardHeader>
                    <CardBody>
                        <div className="space-y-4">
                            <Input
                                label="Your Name"
                                placeholder="Enter your name"
                                value={workerName}
                                onChange={(e) => setWorkerName(e.target.value)}
                            />
                            <Input
                                label="Session Code"
                                placeholder="Enter 6-character session code"
                                value={sessionCode}
                                onChange={(e) => setSessionCode(e.target.value.toUpperCase())}
                                maxLength={6}
                                className="uppercase tracking-widest text-2xl text-center font-bold"
                            />
                            {error && <p className="text-red-400 text-sm">{error}</p>}
                            <Button
                                onClick={handleJoinSession}
                                className="w-full"
                                size="lg"
                                disabled={!sessionCode.trim() || !workerName.trim()}
                            >
                                <LogIn className="w-5 h-5 mr-2" />
                                Join Session
                            </Button>
                        </div>
                    </CardBody>
                </Card>

                {/* Previous Sessions */}
                {sessionLogs.length > 0 && (
                    <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
                        <h2 className="text-2xl font-bold mb-4">Previous Sessions</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {sessionLogs.map((session, index) => (
                                <Card key={session.id} hover className="animate-slide-in" style={{ animationDelay: `${index * 0.05}s` }}>
                                    <CardHeader>
                                        <CardTitle className="text-lg">{session.workflowName}</CardTitle>
                                    </CardHeader>
                                    <CardBody>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-400">Session Code:</span>
                                                <span className="font-mono font-bold text-primary-400">{session.code}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-400">Date:</span>
                                                <span>{new Date(session.startedAt).toLocaleDateString()}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-400">Tasks Completed:</span>
                                                <span>
                                                    {session.assignments.filter((a) => a.status === 'completed').length} /{' '}
                                                    {session.assignments.length}
                                                </span>
                                            </div>
                                        </div>
                                    </CardBody>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
