import express from 'express';
import prisma from '../lib/prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { CreateCustomerRequest, UpdateCustomerRequest } from '@tailorflow/shared-types';

const router = express.Router();

// All routes are protected
router.use(authenticateToken);

// Get all customers with optional search
router.get('/', async (req: AuthRequest, res) => {
    try {
        const { search, phone } = req.query;

        const where: any = {
            userId: req.userId
        };

        if (search) {
            where.OR = [
                { name: { contains: search as string, mode: 'insensitive' } },
                { phone: { contains: search as string } },
                { city: { contains: search as string, mode: 'insensitive' } }
            ];
        }

        if (phone) {
            where.phone = { contains: phone as string };
        }

        const customers = await prisma.customer.findMany({
            where,
            orderBy: { createdAt: 'desc' }
        });

        res.json({ success: true, data: customers });
    } catch (error) {
        console.error('Get customers error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch customers' });
    }
});

// Create customer
router.post('/', async (req: AuthRequest, res) => {
    try {
        const { name, phone, city, address, notes }: CreateCustomerRequest = req.body;

        const customer = await prisma.customer.create({
            data: {
                name,
                phone,
                city,
                address,
                notes,
                userId: req.userId!
            }
        });

        res.json({ success: true, data: customer });
    } catch (error: any) {
        console.error('Create customer error:', error);
        if (error.code === 'P2002') {
            res.status(400).json({ success: false, error: 'Customer with this phone number already exists' });
        } else {
            res.status(500).json({ success: false, error: 'Failed to create customer' });
        }
    }
});

// Get customer by ID
router.get('/:id', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;

        const customer = await prisma.customer.findFirst({
            where: {
                id,
                userId: req.userId
            },
            include: {
                measurements: true,
                orders: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!customer) {
            return res.status(404).json({ success: false, error: 'Customer not found' });
        }

        res.json({ success: true, data: customer });
    } catch (error) {
        console.error('Get customer error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch customer' });
    }
});

// Update customer
router.put('/:id', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;
        const updateData: UpdateCustomerRequest = req.body;

        const customer = await prisma.customer.updateMany({
            where: {
                id,
                userId: req.userId
            },
            data: updateData
        });

        if (customer.count === 0) {
            return res.status(404).json({ success: false, error: 'Customer not found' });
        }

        const updated = await prisma.customer.findUnique({ where: { id } });
        res.json({ success: true, data: updated });
    } catch (error) {
        console.error('Update customer error:', error);
        res.status(500).json({ success: false, error: 'Failed to update customer' });
    }
});

// Delete customer
router.delete('/:id', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;

        const deleted = await prisma.customer.deleteMany({
            where: {
                id,
                userId: req.userId
            }
        });

        if (deleted.count === 0) {
            return res.status(404).json({ success: false, error: 'Customer not found' });
        }

        res.json({ success: true, data: { deleted: true } });
    } catch (error) {
        console.error('Delete customer error:', error);
        res.status(500).json({ success: false, error: 'Failed to delete customer' });
    }
});

export default router;
