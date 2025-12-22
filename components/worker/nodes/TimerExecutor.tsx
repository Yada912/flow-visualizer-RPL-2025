import { useState, useEffect } from 'react';
import { WorkflowNode } from '@/types';
import { Button } from '@/components/ui/Button';
import { Clock, Plus, Play, Pause, Forward } from 'lucide-react';

interface TimerExecutorProps {
    node: WorkflowNode;
    onComplete: () => void;
}

export default function TimerExecutor({ node, onComplete }: TimerExecutorProps) {
    const duration = node.data.duration || 60;
    const extensible = node.data.extensible || false;
    const startType = node.data.timerStartType || 'manual';

    const [timeLeft, setTimeLeft] = useState(duration);
    const [isRunning, setIsRunning] = useState(startType === 'auto');
    const [extended, setExtended] = useState(false);
    const [hasStarted, setHasStarted] = useState(startType === 'auto');

    useEffect(() => {
        if (!isRunning || timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    setIsRunning(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isRunning, timeLeft]);

    const handleStart = () => {
        setIsRunning(true);
        setHasStarted(true);
    };

    const handlePause = () => {
        setIsRunning(false);
    };

    const handleExtend = () => {
        setTimeLeft((prev) => prev + 60);
        setExtended(true);
        if (!isRunning && hasStarted) setIsRunning(true);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const canComplete = !extensible || timeLeft === 0;

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
                <Clock className="w-6 h-6 text-yellow-400" />
                <h3 className="text-xl font-bold">{node.data.label}</h3>
            </div>

            <div className="text-center">
                <div className="relative inline-block">
                    {/* Circular progress */}
                    <svg className="w-48 h-48 transform -rotate-90">
                        <circle
                            cx="96"
                            cy="96"
                            r="88"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="none"
                            className="text-gray-700"
                        />
                        <circle
                            cx="96"
                            cy="96"
                            r="88"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="none"
                            className={`${timeLeft === 0 ? 'text-green-500' : 'text-yellow-500'} transition-all duration-1000`}
                            strokeDasharray={`${2 * Math.PI * 88}`}
                            strokeDashoffset={`${2 * Math.PI * 88 * (1 - timeLeft / duration)}`}
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-5xl font-bold font-mono">{formatTime(timeLeft)}</div>
                            <div className="text-sm text-gray-400 mt-2">
                                {timeLeft === 0 ? 'Time\'s up!' : isRunning ? 'remaining' : 'paused'}
                            </div>
                        </div>
                    </div>
                </div>

                {extended && (
                    <p className="text-sm text-blue-400 mt-4">Timer extended by 60 seconds</p>
                )}
            </div>

            <div className="flex flex-col gap-3 items-center">
                {/* Timer Controls */}
                <div className="flex gap-2">
                    {!isRunning && timeLeft > 0 && (
                        <Button onClick={handleStart} variant="outline" className="min-w-[120px]">
                            <Play className="w-4 h-4 mr-2" />
                            {hasStarted ? 'Resume' : 'Start Timer'}
                        </Button>
                    )}
                    {isRunning && timeLeft > 0 && (
                        <Button onClick={handlePause} variant="outline" className="min-w-[120px]">
                            <Pause className="w-4 h-4 mr-2" />
                            Pause
                        </Button>
                    )}

                    {extensible && timeLeft > 0 && (
                        <Button variant="secondary" onClick={handleExtend} className="min-w-[120px]">
                            <Plus className="w-4 h-4 mr-2" />
                            Add 60s
                        </Button>
                    )}
                </div>

                {/* Completion Control */}
                {(timeLeft === 0 || !node.data.extensible) && (
                    <Button
                        onClick={onComplete}
                        disabled={!canComplete}
                        className="w-full max-w-xs mt-2"
                        variant={timeLeft === 0 ? 'primary' : 'secondary'}
                    >
                        {timeLeft === 0 ? (
                            <>
                                Continue <Forward className="w-4 h-4 ml-2" />
                            </>
                        ) : (
                            'Skip Timer'
                        )}
                    </Button>
                )}
            </div>
        </div>
    );
}
