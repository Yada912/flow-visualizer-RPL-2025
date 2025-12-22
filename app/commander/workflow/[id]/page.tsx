'use client';

import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Hammer, Radio } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import CommandingMode from '@/components/commander/CommandingMode';
import BuilderMode from '@/components/commander/BuilderMode';

export default function WorkflowPage() {
    const params = useParams();
    const router = useRouter();
    const workflowId = params.id as string;

    const workflow = useStore((state) => state.getWorkflow(workflowId));
    const hasHydrated = useStore((state) => state.hasHydrated);
    const [mode, setMode] = useState<'commanding' | 'builder'>('commanding');

    if (!hasHydrated) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    if (!workflow) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">Workflow not found</h2>
                    <Button onClick={() => router.push('/commander')}>Back to Dashboard</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <header className="glass-strong border-b border-white/10 p-4">
                <div className="max-w-full mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/commander" className="text-gray-400 hover:text-white transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold">{workflow.name}</h1>
                            <p className="text-sm text-gray-400">{workflow.description}</p>
                        </div>
                    </div>

                    {/* Mode Toggle */}
                    <div className="flex items-center gap-2 glass rounded-lg p-1">
                        <button
                            onClick={() => setMode('commanding')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${mode === 'commanding'
                                ? 'bg-primary-500 text-white'
                                : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            <Radio className="w-4 h-4" />
                            Commanding
                        </button>
                        <button
                            onClick={() => setMode('builder')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${mode === 'builder'
                                ? 'bg-primary-500 text-white'
                                : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            <Hammer className="w-4 h-4" />
                            Builder
                        </button>
                    </div>
                </div>
            </header>

            {/* Mode Content */}
            <div className="flex-1">
                {mode === 'commanding' ? (
                    <CommandingMode workflow={workflow} />
                ) : (
                    <BuilderMode workflow={workflow} />
                )}
            </div>
        </div>
    );
}
