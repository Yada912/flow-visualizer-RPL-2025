import { WorkflowNode } from '@/types';
import { Button } from '@/components/ui/Button';
import { CheckCircle2 } from 'lucide-react';

interface EndExecutorProps {
    node: WorkflowNode;
    onComplete: () => void;
}

export default function EndExecutor({ node, onComplete }: EndExecutorProps) {
    return (
        <div className="text-center py-8 space-y-4 animate-scale-in">
            <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold">Task Complete!</h3>
            <p className="text-gray-400">Great job! You've finished all the steps.</p>
            <Button onClick={onComplete} size="lg" variant="primary">
                Finish Task
            </Button>
        </div>
    );
}
