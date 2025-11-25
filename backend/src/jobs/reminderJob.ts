import cron from 'node-cron';
import prisma from '../lib/prisma';
import { createNotification } from '../services/notificationService';
import { NotificationType } from '@tailorflow/shared-types';

export function startReminderJob() {
    // Run every day at 9:00 AM
    cron.schedule('0 9 * * *', async () => {
        console.log('[Cron Job] Running due date reminder check...');

        try {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(0, 0, 0, 0);

            const dayAfterTomorrow = new Date(tomorrow);
            dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

            // Find orders due tomorrow that are not yet delivered
            const ordersDueTomorrow = await prisma.order.findMany({
                where: {
                    dueDate: {
                        gte: tomorrow,
                        lt: dayAfterTomorrow
                    },
                    status: {
                        notIn: ['DELIVERED']
                    }
                },
                include: {
                    customer: true
                }
            });

            console.log(`[Cron Job] Found ${ordersDueTomorrow.length} orders due tomorrow`);

            // Create reminder notifications
            for (const order of ordersDueTomorrow) {
                const message = `Reminder: Order ${order.orderId} is due tomorrow for ${order.customer.name}.`;
                await createNotification(
                    order.userId,
                    NotificationType.ORDER_DUE_REMINDER,
                    message,
                    order.id
                );
            }

            console.log('[Cron Job] Reminder notifications created successfully');
        } catch (error) {
            console.error('[Cron Job] Error creating reminder notifications:', error);
        }
    });

    console.log('[Cron Job] Due date reminder job scheduled (runs daily at 9:00 AM)');
}
