import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
    // Get the headers
    const headerPayload = await headers();
    const svix_id = headerPayload.get("svix-id");
    const svix_timestamp = headerPayload.get("svix-timestamp");
    const svix_signature = headerPayload.get("svix-signature");

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
        return new Response('Error occured -- no svix headers', {
            status: 400
        });
    }

    // Get the body
    const payload = await req.json();
    const body = JSON.stringify(payload);

    // Create a new Svix instance with your secret.
    const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET || "");

    let evt: WebhookEvent;

    // Verify the payload with the headers
    try {
        evt = wh.verify(body, {
            "svix-id": svix_id,
            "svix-timestamp": svix_timestamp,
            "svix-signature": svix_signature,
        }) as WebhookEvent;
    } catch (err) {
        console.error('Error verifying webhook:', err);
        return new Response('Error occured', {
            status: 400
        });
    }

    const { id } = evt.data;
    const eventType = evt.type;

    if (eventType === 'user.created') {
        const { email_addresses, image_url, first_name, last_name } = evt.data;

        await db.insert(users).values({
            id: crypto.randomUUID(),
            clerkUserId: id!,
            email: email_addresses[0].email_address,
            name: `${first_name || ''} ${last_name || ''}`.trim(),
            avatarUrl: image_url,
            createdAt: new Date(),
        });
    }

    if (eventType === 'user.updated') {
        const { email_addresses, image_url, first_name, last_name } = evt.data;

        await db.update(users)
            .set({
                email: email_addresses[0].email_address,
                name: `${first_name || ''} ${last_name || ''}`.trim(),
                avatarUrl: image_url,
                lastSeenAt: new Date(),
            })
            .where(eq(users.clerkUserId, id!));
    }

    return new Response('', { status: 200 });
}
