'use client';

import { useState } from 'react';
import { useStore } from '@/store/useStore';
import Link from 'next/link';
import { Plus, Workflow, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Input, TextArea } from '@/components/ui/Input';

export default function CommanderDashboard() {
    const workflows = useStore((state) => state.workflows);
    const createWorkflow = useStore((state) => state.createWorkflow);

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [workflowName, setWorkflowName] = useState('');
    const [workflowDescription, setWorkflowDescription] = useState('');

    const handleCreate = () => {
        if (workflowName.trim()) {
            createWorkflow(workflowName, workflowDescription);
            setWorkflowName('');
            setWorkflowDescription('');
            setShowCreateModal(false);
        }
    };

    return (
        <div className="min-h-screen p-8">
            {/* Header */}
            <div className="max-w-7xl mx-auto mb-8">
                <div className="flex items-center justify-between">
                    <div>
                        <Link href="/" className="inline-flex items-center text-gray-400 hover:text-white mb-4 transition-colors">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Home
                        </Link>
                        <h1 className="text-4xl font-bold text-gradient">Commander Dashboard</h1>
                        <p className="text-gray-400 mt-2">Manage your workflows and coordinate tasks</p>
                    </div>
                    <Button onClick={() => setShowCreateModal(true)} size="lg">
                        <Plus className="w-5 h-5 mr-2" />
                        New Workflow
                    </Button>
                </div>
            </div>

            {/* Workflows Grid */}
            <div className="max-w-7xl mx-auto">
                {workflows.length === 0 ? (
                    <div className="text-center py-20 animate-fade-in">
                        <Workflow className="w-24 h-24 text-gray-600 mx-auto mb-6" />
                        <h2 className="text-2xl font-semibold text-gray-400 mb-4">No workflows yet</h2>
                        <p className="text-gray-500 mb-8">Create your first workflow to get started</p>
                        <Button onClick={() => setShowCreateModal(true)}>
                            <Plus className="w-5 h-5 mr-2" />
                            Create Workflow
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {workflows.map((workflow, index) => (
                            <Link href={`/commander/workflow/${workflow.id}`} key={workflow.id}>
                                <Card hover className="h-full animate-slide-in" style={{ animationDelay: `${index * 0.05}s` }}>
                                    <CardHeader>
                                        <CardTitle className="flex items-start justify-between">
                                            <span className="flex-1">{workflow.name}</span>
                                            <Workflow className="w-5 h-5 text-primary-400 flex-shrink-0 ml-2" />
                                        </CardTitle>
                                    </CardHeader>
                                    <CardBody>
                                        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                                            {workflow.description || 'No description'}
                                        </p>
                                        <div className="flex items-center justify-between text-xs text-gray-500">
                                            <span>{workflow.tasks.length} task{workflow.tasks.length !== 1 ? 's' : ''}</span>
                                            <span>{new Date(workflow.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </CardBody>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Workflow Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                title="Create New Workflow"
                size="md"
            >
                <div className="space-y-4">
                    <Input
                        label="Workflow Name"
                        placeholder="e.g., Restaurant Kitchen Flow"
                        value={workflowName}
                        onChange={(e) => setWorkflowName(e.target.value)}
                        autoFocus
                    />
                    <TextArea
                        label="Description"
                        placeholder="Describe what this workflow is for..."
                        value={workflowDescription}
                        onChange={(e) => setWorkflowDescription(e.target.value)}
                        rows={4}
                    />
                    <div className="flex justify-end gap-3 mt-6">
                        <Button variant="ghost" onClick={() => setShowCreateModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleCreate} disabled={!workflowName.trim()}>
                            Create Workflow
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
