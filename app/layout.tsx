import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'Flow Visualizer - Workflow Management System',
    description: 'Visual task workflow management with node-based task building',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
