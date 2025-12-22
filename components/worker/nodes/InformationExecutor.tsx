import { WorkflowNode } from '@/types';
import { Button } from '@/components/ui/Button';
import { Info } from 'lucide-react';

interface InformationExecutorProps {
    node: WorkflowNode;
    onComplete: () => void;
}

export default function InformationExecutor({ node, onComplete }: InformationExecutorProps) {
    return (
        <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
                <Info className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-bold">{node.data.label}</h3>
            </div>

            <div className="glass-strong rounded-lg p-6">
                <p className="text-lg whitespace-pre-wrap leading-relaxed text-gray-200">
                    {node.data.message || 'No message provided'}
                </p>
            </div>

            <div className="flex justify-end">
                <Button onClick={onComplete}>
                    Got it, Continue
                </Button>
            </div>
        </div>
    );
}
