import { WorkflowNode } from '@/types';
import { Button } from '@/components/ui/Button';
import { Play } from 'lucide-react';

interface StartExecutorProps {
    node: WorkflowNode;
    onComplete: () => void;
}

export default function StartExecutor({ node, onComplete }: StartExecutorProps) {
    return (
        <div className="text-center py-8 space-y-4 animate-scale-in">
            <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto">
                <Play className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold">{node.data.label}</h3>
            <p className="text-gray-400">Ready to begin this task</p>
            <Button onClick={onComplete} size="lg">
                Start Task
            </Button>
        </div>
    );
}
