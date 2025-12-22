import React from 'react';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'pending' | 'in-progress' | 'completed' | 'default';
    className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
    const variants = {
        pending: 'status-pending',
        'in-progress': 'status-in-progress',
        completed: 'status-completed',
        default: 'bg-gray-500/20 text-gray-300 border border-gray-500/30',
    };

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}
        >
            {children}
        </span>
    );
};
