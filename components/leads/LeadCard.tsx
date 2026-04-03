'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Building2, Mail, Phone, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface Lead {
    id: string;
    name: string;
    company?: string | null;
    email?: string | null;
    phone?: string | null;
    estimatedValue?: number | null;
    status: string | null; // Changed to allow null
    createdAt: Date;
    updatedAt: Date;
}

export function LeadCard({ lead }: { lead: Lead }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: lead.id });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <Card
            ref={setNodeRef}
            style={style}
            className="group cursor-grab active:cursor-grabbing hover:border-blue-500/50 transition-colors shadow-sm"
            {...attributes}
            {...listeners}
        >
            <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between space-y-0">
                <div className="space-y-1">
                    <CardTitle className="text-sm font-bold leading-none group-hover:text-blue-500 transition-colors">
                        {lead.name}
                    </CardTitle>
                    {lead.company && (
                        <div className="flex items-center text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                            <Building2 className="mr-1 h-3 w-3" />
                            {lead.company}
                        </div>
                    )}
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreVertical className="h-3 w-3" />
                </Button>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
                <div className="flex flex-wrap gap-1">
                    {lead.email && (
                        <Badge variant="secondary" className="text-[10px] h-5 bg-blue-500/5 text-blue-600 border-none">
                            <Mail className="mr-1 h-2.5 w-2.5" /> E-mail
                        </Badge>
                    )}
                    {lead.phone && (
                        <Badge variant="secondary" className="text-[10px] h-5 bg-green-500/5 text-green-600 border-none">
                            <Phone className="mr-1 h-2.5 w-2.5" /> WhatsApp
                        </Badge>
                    )}
                </div>

                <div className="flex justify-between items-end">
                    <div className="text-xs font-bold text-slate-900">
                        {lead.estimatedValue ? `R$ ${lead.estimatedValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'R$ 0,00'}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
