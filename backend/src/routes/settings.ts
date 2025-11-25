import express from 'express';
import prisma from '../lib/prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { UpdateSettingsRequest } from '@tailorflow/shared-types';

const router = express.Router();

router.use(authenticateToken);

// Get settings
router.get('/', async (req: AuthRequest, res) => {
    try {
        let settings = await prisma.settings.findUnique({
            where: { userId: req.userId }
        });

        // Create default settings if they don't exist
        if (!settings) {
            const user = await prisma.user.findUnique({
                where: { id: req.userId }
            });

            if (user) {
                settings = await prisma.settings.create({
                    data: {
                        userId: req.userId!,
                        shopName: user.shopName,
                        shopPhone: user.shopPhone,
                        shopAddress: user.shopAddress,
                        includeMeasurementsOnSlip: true
                    }
                });
            }
        }

        res.json({ success: true, data: settings });
    } catch (error) {
        console.error('Get settings error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch settings' });
    }
});

// Update settings
router.put('/', async (req: AuthRequest, res) => {
    try {
        const updateData: UpdateSettingsRequest = req.body;

        const settings = await prisma.settings.upsert({
            where: { userId: req.userId! },
            update: updateData,
            create: {
                userId: req.userId!,
                shopName: updateData.shopName || '',
                shopPhone: updateData.shopPhone || '',
                shopAddress: updateData.shopAddress || '',
                includeMeasurementsOnSlip: updateData.includeMeasurementsOnSlip ?? true
            }
        });

        res.json({ success: true, data: settings });
    } catch (error) {
        console.error('Update settings error:', error);
        res.status(500).json({ success: false, error: 'Failed to update settings' });
    }
});

export default router;
