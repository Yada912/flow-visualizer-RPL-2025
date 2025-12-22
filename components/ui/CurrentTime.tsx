'use client';

import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export default function CurrentTime() {
    const [time, setTime] = useState<Date | null>(null);

    useEffect(() => {
        setTime(new Date());
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Prevent hydration mismatch by not rendering until client-side
    if (!time) return <div className="w-16 h-4 bg-gray-800/50 rounded animate-pulse" />;

    return (
        <div className="flex items-center gap-2 text-gray-400">
            <Clock className="w-4 h-4" />
            <span className="text-sm font-medium tabular-nums">
                {time.toLocaleTimeString()}
            </span>
        </div>
    );
}
