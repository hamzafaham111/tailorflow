import prisma from '../lib/prisma';
import { NotificationType } from '@tailorflow/shared-types';

export async function createNotification(
    userId: string,
    type: NotificationType,
    message: string,
    orderId?: string
) {
    await prisma.notification.create({
        data: {
            userId,
            type,
            message,
            orderId
        }
    });

    // Placeholder for future SMS/WhatsApp integration
    await sendExternalNotification(message);
}

async function sendExternalNotification(message: string): Promise<void> {
    // TODO: Integrate with SMS gateway (Twilio) or WhatsApp API
    console.log('[Notification Placeholder] Would send:', message);

    // Future implementation:
    // - Send SMS via Twilio
    // - Send WhatsApp message
    // - Send push notification
}

export { sendExternalNotification };
