import express from 'express';
import prisma from '../lib/prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);

// Get all notifications for current user
router.get('/', async (req: AuthRequest, res) => {
    try {
        const notifications = await prisma.notification.findMany({
            where: { userId: req.userId },
            include: {
                order: {
                    include: {
                        customer: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 50 // Limit to recent 50 notifications
        });

        res.json({ success: true, data: notifications });
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
    }
});

// Mark notification as read
router.patch('/:id/read', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;

        const notification = await prisma.notification.findFirst({
            where: {
                id,
                userId: req.userId
            }
        });

        if (!notification) {
            return res.status(404).json({ success: false, error: 'Notification not found' });
        }

        const updated = await prisma.notification.update({
            where: { id },
            data: { isRead: true }
        });

        res.json({ success: true, data: updated });
    } catch (error) {
        console.error('Mark notification read error:', error);
        res.status(500).json({ success: false, error: 'Failed to update notification' });
    }
});

export default router;
