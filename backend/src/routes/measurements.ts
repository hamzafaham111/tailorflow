import express from 'express';
import prisma from '../lib/prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { SaveMeasurementRequest } from '@tailorflow/shared-types';

const router = express.Router();

router.use(authenticateToken);

// Get all measurements for a customer
router.get('/customer/:customerId', async (req: AuthRequest, res) => {
    try {
        const { customerId } = req.params;

        // Verify customer belongs to user
        const customer = await prisma.customer.findFirst({
            where: {
                id: customerId,
                userId: req.userId
            }
        });

        if (!customer) {
            return res.status(404).json({ success: false, error: 'Customer not found' });
        }

        const measurements = await prisma.measurement.findMany({
            where: { customerId },
            orderBy: { updatedAt: 'desc' }
        });

        // Parse JSON measurements
        const parsedMeasurements = measurements.map(m => ({
            ...m,
            measurements: JSON.parse(m.measurements)
        }));

        res.json({ success: true, data: parsedMeasurements });
    } catch (error) {
        console.error('Get measurements error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch measurements' });
    }
});

// Save or update measurement
router.post('/', async (req: AuthRequest, res) => {
    try {
        const { customerId, garmentType, measurements }: SaveMeasurementRequest = req.body;

        // Verify customer belongs to user
        const customer = await prisma.customer.findFirst({
            where: {
                id: customerId,
                userId: req.userId
            }
        });

        if (!customer) {
            return res.status(404).json({ success: false, error: 'Customer not found' });
        }

        // Upsert measurement (create or update)
        const measurement = await prisma.measurement.upsert({
            where: {
                customerId_garmentType: {
                    customerId,
                    garmentType
                }
            },
            update: {
                measurements: JSON.stringify(measurements)
            },
            create: {
                customerId,
                garmentType,
                measurements: JSON.stringify(measurements)
            }
        });

        res.json({
            success: true,
            data: {
                ...measurement,
                measurements: JSON.parse(measurement.measurements)
            }
        });
    } catch (error) {
        console.error('Save measurement error:', error);
        res.status(500).json({ success: false, error: 'Failed to save measurement' });
    }
});

// Get specific measurement
router.get('/:id', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;

        const measurement = await prisma.measurement.findUnique({
            where: { id },
            include: {
                customer: true
            }
        });

        if (!measurement || measurement.customer.userId !== req.userId) {
            return res.status(404).json({ success: false, error: 'Measurement not found' });
        }

        res.json({
            success: true,
            data: {
                ...measurement,
                measurements: JSON.parse(measurement.measurements)
            }
        });
    } catch (error) {
        console.error('Get measurement error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch measurement' });
    }
});

// Delete measurement
router.delete('/:id', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;

        const measurement = await prisma.measurement.findUnique({
            where: { id },
            include: { customer: true }
        });

        if (!measurement || measurement.customer.userId !== req.userId) {
            return res.status(404).json({ success: false, error: 'Measurement not found' });
        }

        await prisma.measurement.delete({ where: { id } });

        res.json({ success: true, data: { deleted: true } });
    } catch (error) {
        console.error('Delete measurement error:', error);
        res.status(500).json({ success: false, error: 'Failed to delete measurement' });
    }
});

export default router;
