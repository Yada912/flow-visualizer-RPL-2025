import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { WorkflowNode } from '@/types';
import { Button } from '@/components/ui/Button';
import { Terminal, CheckCircle } from 'lucide-react';

interface PushExecutorProps {
    node: WorkflowNode;
    workerId: string;
    workerName: string;
    onComplete: () => void;
}

export default function PushExecutor({ node, workerId, workerName, onComplete }: PushExecutorProps) {
    const pushToTerminal = useStore((state) => state.pushToTerminal);
    const [pushed, setPushed] = useState(false);

    const handlePush = () => {
        pushToTerminal(workerId, workerName, node.data.pushData || '');
        setPushed(true);
        setTimeout(onComplete, 1000);
    };

    return (
        <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
                <Terminal className="w-6 h-6 text-cyan-400" />
                <h3 className="text-xl font-bold">{node.data.label}</h3>
            </div>

            {!pushed ? (
                <>
                    <div className="glass-strong rounded-lg p-6">
                        <p className="text-sm text-gray-400 mb-2">Data to push to terminal:</p>
                        <p className="font-mono text-green-400">{node.data.pushData || 'No data'}</p>
                    </div>

                    <div className="flex justify-end">
                        <Button onClick={handlePush}>
                            Push to Terminal
                        </Button>
                    </div>
                </>
            ) : (
                <div className="text-center py-8">
                    <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                    <p className="text-lg font-semibold">Data pushed successfully!</p>
                </div>
            )}
        </div>
    );
}
