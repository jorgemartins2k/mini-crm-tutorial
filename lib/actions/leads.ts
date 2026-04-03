'use server';

import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { leads, activities, users } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getUserId() {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) return null;

    const user = await db.query.users.findFirst({
        where: eq(users.clerkUserId, clerkUserId),
    });

    return user?.id || null;
}

export async function createLead(data: {
    name: string;
    email?: string | null;
    phone?: string | null;
    company?: string | null;
    estimatedValue?: number | null;
}) {
    const userId = await getUserId();
    if (!userId) throw new Error('Não autorizado');

    const leadId = crypto.randomUUID();

    await db.insert(leads).values({
        id: leadId,
        userId,
        ...data,
        status: 'novo',
        createdAt: new Date(),
        updatedAt: new Date(),
    });

    revalidatePath('/dashboard');
    return { success: true, leadId };
}

export async function updateLeadStatus(leadId: string, newStatus: string) {
    const userId = await getUserId();
    if (!userId) throw new Error('Não autorizado');

    const lead = await db.query.leads.findFirst({
        where: and(eq(leads.id, leadId), eq(leads.userId, userId))
    });

    if (!lead) throw new Error('Lead não encontrado');

    await db.update(leads)
        .set({ status: newStatus, updatedAt: new Date() })
        .where(eq(leads.id, leadId));

    // Registrar atividade
    await db.insert(activities).values({
        id: crypto.randomUUID(),
        userId,
        leadId,
        type: 'status_mudou',
        content: `Status alterado de "${lead.status}" para "${newStatus}"`,
        metadata: JSON.stringify({ from: lead.status, to: newStatus }),
        createdAt: new Date(),
    });

    revalidatePath('/dashboard');
    return { success: true };
}

export async function deleteLead(leadId: string) {
    const userId = await getUserId();
    if (!userId) throw new Error('Não autorizado');

    await db.update(leads)
        .set({ deletedAt: new Date() })
        .where(and(eq(leads.id, leadId), eq(leads.userId, userId)));

    revalidatePath('/dashboard');
    return { success: true };
}
