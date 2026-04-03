'use client';

import React, { useState } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragEndEvent,
    DragOverEvent,
    defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { LeadCard, Lead } from './LeadCard';
import { updateLeadStatus } from '@/lib/actions/leads';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

const COLUMNS = [
    { id: 'novo', label: 'Novo Lead', color: 'bg-slate-100/50', border: 'border-slate-200' },
    { id: 'contato', label: 'Contato Feito', color: 'bg-blue-50/50', border: 'border-blue-100' },
    { id: 'proposta', label: 'Proposta', color: 'bg-purple-50/50', border: 'border-purple-100' },
    { id: 'negociacao', label: 'Negociação', color: 'bg-orange-50/50', border: 'border-orange-100' },
    { id: 'fechado', label: 'Fechado', color: 'bg-green-50/50', border: 'border-green-100' },
];

export function KanbanBoard({ initialLeads }: { initialLeads: Lead[] }) {
    const [leads, setLeads] = useState<Lead[]>(initialLeads);
    const [activeId, setActiveId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 5 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeLead = leads.find((l: Lead) => l.id === active.id);
        if (!activeLead) return;

        const overId = over.id as string;

        // If dropping over a column container
        if (COLUMNS.map(c => c.id).includes(overId)) {
            if (activeLead.status !== overId) {
                setLeads((prev: Lead[]) => prev.map((l: Lead) =>
                    l.id === active.id ? { ...l, status: overId } : l
                ));
            }
        }
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const leadId = active.id as string;
        const overId = over.id as string;

        // Determine actual goal status
        const targetStatus = COLUMNS.map(c => c.id).includes(overId)
            ? overId
            : leads.find(l => l.id === overId)?.status;

        if (targetStatus && targetStatus !== initialLeads.find(l => l.id === leadId)?.status) {
            await updateLeadStatus(leadId, targetStatus);
        }
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            <div className="flex gap-4 h-[calc(100vh-12rem)] min-w-full pb-4">
                {COLUMNS.map((column) => {
                    const columnLeads = leads.filter((l: Lead) => l.status === column.id);
                    const totalValue = columnLeads.reduce((sum: number, l: Lead) => sum + Number(l.estimatedValue || 0), 0);

                    return (
                        <div key={column.id} className="flex-shrink-0 w-80 flex flex-col">
                            <div className={`p-3 rounded-t-xl border-t border-x ${column.border} ${column.color} flex justify-between items-center`}>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-sm text-slate-700">{column.label}</h3>
                                    <Badge variant="secondary" className="bg-white/50 text-[10px] h-5">
                                        {columnLeads.length}
                                    </Badge>
                                </div>
                                <span className="text-[10px] font-bold text-slate-500">
                                    R$ {totalValue.toLocaleString('pt-BR')}
                                </span>
                            </div>

                            <SortableContext
                                id={column.id}
                                items={columnLeads.map(l => l.id)}
                                strategy={verticalListSortingStrategy}
                            >
                                <ScrollArea
                                    id={column.id}
                                    className={`flex-1 p-3 border ${column.border} ${column.color}/30 rounded-b-xl space-y-3`}
                                >
                                    <div className="space-y-3 min-h-[100px]">
                                        {columnLeads.map(lead => (
                                            <LeadCard key={lead.id} lead={lead} />
                                        ))}
                                    </div>
                                </ScrollArea>
                            </SortableContext>
                        </div>
                    );
                })}
            </div>

            <DragOverlay dropAnimation={{
                sideEffects: defaultDropAnimationSideEffects({
                    styles: {
                        active: {
                            opacity: '0.5',
                        },
                    },
                }),
            }}>
                {activeId ? (
                    <LeadCard lead={leads.find(l => l.id === activeId)!} />
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
