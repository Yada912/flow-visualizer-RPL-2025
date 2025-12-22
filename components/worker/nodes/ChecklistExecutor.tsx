import { useState } from 'react';
import { WorkflowNode, ChecklistItem } from '@/types';
import { Button } from '@/components/ui/Button';
import { CheckSquare, Square, CheckCircle } from 'lucide-react';

interface ChecklistExecutorProps {
    node: WorkflowNode;
    onComplete: () => void;
}

export default function ChecklistExecutor({ node, onComplete }: ChecklistExecutorProps) {
    const items = node.data.items || [];

    // Helper to get stable ID (fallback for old items without ID)
    const getItemId = (item: ChecklistItem, index: number) => item.id || `idx-${index}`;

    const [checkedIds, setCheckedIds] = useState<Set<string>>(() => {
        const initial = new Set<string>();
        items.forEach((item, index) => {
            // Initialize from completed state
            if (item.completed) {
                initial.add(getItemId(item, index));
            }
        });
        return initial;
    });

    const handleToggle = (id: string) => {
        const newChecked = new Set(checkedIds);
        if (newChecked.has(id)) {
            newChecked.delete(id);
        } else {
            newChecked.add(id);
        }
        setCheckedIds(newChecked);
    };

    const requiredItems = items.filter((item) => item.required);

    const requiredChecked = requiredItems.filter((item, index) =>
        checkedIds.has(getItemId(item, items.indexOf(item)))
    ).length;

    const canComplete = requiredItems.every((item) => {
        const id = getItemId(item, items.indexOf(item));
        return checkedIds.has(id);
    });

    return (
        <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
                <CheckSquare className="w-6 h-6 text-blue-400" />
                <h3 className="text-xl font-bold">{node.data.label}</h3>
            </div>

            <div className="space-y-3">
                {items.map((item, index) => {
                    const id = getItemId(item, index);
                    const isChecked = checkedIds.has(id);
                    return (
                        <button
                            key={id}
                            onClick={() => handleToggle(id)}
                            className={`w-full flex items-start gap-3 p-4 rounded-lg transition-all ${isChecked
                                ? 'bg-green-500/20 border-green-500'
                                : 'bg-white/5 border-white/10 hover:border-primary-500/50'
                                } border hover:bg-white/10`}
                        >
                            <div className="mt-0.5">
                                {isChecked ? (
                                    <CheckCircle className="w-5 h-5 text-green-400" />
                                ) : (
                                    <Square className="w-5 h-5 text-gray-400" />
                                )}
                            </div>
                            <div className="flex-1 text-left">
                                <span className={isChecked ? 'line-through text-gray-500' : 'text-gray-200'}>
                                    {item.text}
                                </span>
                                {item.required && (
                                    <span className="ml-2 text-xs text-red-400">*Required</span>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>

            <div className="pt-4 flex items-center justify-between">
                <span className="text-sm text-gray-400">
                    {requiredChecked} / {requiredItems.length} required items completed
                </span>
                <Button onClick={onComplete} disabled={!canComplete}>
                    Continue
                </Button>
            </div>
        </div>
    );
}
