import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { leads, users } from "@/lib/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { KanbanBoard } from "@/components/leads/KanbanBoard";
import { LeadForm } from "@/components/leads/LeadForm";

export const dynamic = 'force-dynamic';

export default async function LeadsPage() {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) return null;

    const user = await db.query.users.findFirst({
        where: eq(users.clerkUserId, clerkUserId),
    });

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-xl border-slate-200 bg-slate-50/50">
                <p className="text-slate-500 font-medium italic">Sincronizando seu perfil... por favor recarregue em alguns segundos.</p>
            </div>
        )
    }

    // Buscar leads ativos do usuário
    const activeLeads = await db.query.leads.findMany({
        where: and(
            eq(leads.userId, user.id),
            isNull(leads.deletedAt)
        ),
        orderBy: (leads, { desc }) => [desc(leads.createdAt)],
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-slate-800">Pipeline de Vendas</h1>
                    <p className="text-slate-500">Gerencie seus leads e progrida no funil.</p>
                </div>
                <LeadForm />
            </div>

            <KanbanBoard initialLeads={activeLeads} />
        </div>
    );
}
