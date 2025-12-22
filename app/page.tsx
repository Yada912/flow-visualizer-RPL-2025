'use client';

import Link from 'next/link';
import { Users, Briefcase, Workflow } from 'lucide-react';

export default function HomePage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-8">
            {/* Background effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500 opacity-20 rounded-full blur-3xl animate-pulse-soft" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500 opacity-20 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '1s' }} />
            </div>

            <div className="relative z-10 max-w-6xl w-full">
                {/* Header */}
                <div className="text-center mb-16 animate-fade-in">
                    <div className="flex items-center justify-center mb-6">
                        <Workflow className="w-16 h-16 text-primary-400" />
                    </div>
                    <h1 className="text-6xl font-bold mb-4 text-gradient">
                        Flow Visualizer
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Visual workflow management system with real-time task coordination
                    </p>
                </div>

                {/* Role Selection Cards */}
                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {/* Commander Card */}
                    <Link href="/commander" className="block group">
                        <div className="glass-strong rounded-2xl p-8 hover-lift card-hover border-2 border-transparent hover:border-primary-500 h-full animate-slide-in">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Briefcase className="w-12 h-12 text-white" />
                                </div>
                                <h2 className="text-3xl font-bold mb-4">Commander</h2>
                                <p className="text-gray-400 mb-6">
                                    Create workflows, build tasks with visual nodes, and manage sessions with real-time task assignment
                                </p>
                                <ul className="text-left text-sm text-gray-300 space-y-2">
                                    <li className="flex items-start">
                                        <span className="text-primary-400 mr-2">•</span>
                                        Build tasks with visual node editor
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-primary-400 mr-2">•</span>
                                        Start and manage work sessions
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-primary-400 mr-2">•</span>
                                        Assign tasks to workers in real-time
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-primary-400 mr-2">•</span>
                                        Monitor progress with timeline view
                                    </li>
                                </ul>
                                <div className="mt-8 px-6 py-3 gradient-primary rounded-lg font-semibold group-hover:shadow-lg group-hover:shadow-primary-500/50 transition-shadow">
                                    Enter as Commander →
                                </div>
                            </div>
                        </div>
                    </Link>

                    {/* Worker Card */}
                    <Link href="/worker" className="block group">
                        <div className="glass-strong rounded-2xl p-8 hover-lift card-hover border-2 border-transparent hover:border-accent-500 h-full animate-slide-in" style={{ animationDelay: '0.1s' }}>
                            <div className="flex flex-col items-center text-center">
                                <div className="w-24 h-24 rounded-full gradient-accent flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Users className="w-12 h-12 text-white" />
                                </div>
                                <h2 className="text-3xl font-bold mb-4">Worker</h2>
                                <p className="text-gray-400 mb-6">
                                    Join sessions with a code and execute assigned tasks with guided step-by-step workflows
                                </p>
                                <ul className="text-left text-sm text-gray-300 space-y-2">
                                    <li className="flex items-start">
                                        <span className="text-accent-400 mr-2">•</span>
                                        Join sessions with session code
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-accent-400 mr-2">•</span>
                                        Receive and execute task assignments
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-accent-400 mr-2">•</span>
                                        Follow guided node-based workflows
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-accent-400 mr-2">•</span>
                                        View task history and progress
                                    </li>
                                </ul>
                                <div className="mt-8 px-6 py-3 gradient-accent rounded-lg font-semibold group-hover:shadow-lg group-hover:shadow-accent-500/50 transition-shadow">
                                    Enter as Worker →
                                </div>
                            </div>
                        </div>
                    </Link>
                </div>

                {/* Footer info */}
                <div className="mt-16 text-center text-gray-500 text-sm animate-fade-in" style={{ animationDelay: '0.3s' }}>
                    <p>Node-based task builder • Real-time coordination • Session management</p>
                </div>
            </div>
        </div>
    );
}
