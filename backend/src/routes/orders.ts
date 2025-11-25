import express from 'express';
import prisma from '../lib/prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import {
    CreateOrderRequest,
    UpdateOrderRequest,
    UpdateOrderStatusRequest,
    UpdateOrderPaymentRequest,
    PaymentStatus,
    NotificationType
} from '@tailorflow/shared-types';
import { generateOrderId } from '../utils/orderIdGenerator';
import { createNotification } from '../services/notificationService';

const router: express.Router = express.Router();

router.use(authenticateToken);

// Calculate payment status based on amounts
function calculatePaymentStatus(totalAmount: number, amountPaid: number): PaymentStatus {
    if (amountPaid === 0) return PaymentStatus.UNPAID;
    if (amountPaid >= totalAmount) return PaymentStatus.PAID;
    return PaymentStatus.PARTIALLY_PAID;
}

// Get orders with filters
router.get('/', async (req: AuthRequest, res) => {
    try {
        const { status, search, dueDate } = req.query;

        const where: any = {
            userId: req.userId
        };

        if (status) {
            where.status = status;
        }

        if (search) {
            where.OR = [
                { orderId: { contains: search as string, mode: 'insensitive' } },
                { customer: { name: { contains: search as string, mode: 'insensitive' } } },
                { customer: { phone: { contains: search as string } } }
            ];
        }

        // Filter by due date
        if (dueDate === 'today') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            where.dueDate = {
                gte: today,
                lt: tomorrow
            };
        } else if (dueDate === 'overdue') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            where.dueDate = {
                lt: today
            };
            where.status = {
                notIn: ['DELIVERED']
            };
        } else if (dueDate === 'upcoming') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const nextWeek = new Date(today);
            nextWeek.setDate(nextWeek.getDate() + 7);

            where.dueDate = {
                gte: today,
                lte: nextWeek
            };
        }

        const orders = await prisma.order.findMany({
            where,
            include: {
                customer: true
            },
            orderBy: { createdAt: 'desc' }
        });

        // Parse measurements and calculate payment status
        const parsedOrders = orders.map(order => {
            const remainingBalance = order.totalAmount - order.amountPaid;
            const paymentStatus = calculatePaymentStatus(order.totalAmount, order.amountPaid);

            return {
                ...order,
                measurements: JSON.parse(order.measurements),
                remainingBalance,
                paymentStatus
            };
        });

        res.json({ success: true, data: parsedOrders });
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch orders' });
    }
});

// Get order stats for dashboard
router.get('/stats', async (req: AuthRequest, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Total active orders (not delivered)
        const totalActiveOrders = await prisma.order.count({
            where: {
                userId: req.userId,
                status: {
                    notIn: ['DELIVERED']
                }
            }
        });

        // Overdue orders
        const overdueOrders = await prisma.order.count({
            where: {
                userId: req.userId,
                dueDate: {
                    lt: today
                },
                status: {
                    notIn: ['DELIVERED']
                }
            }
        });

        // Due today
        const dueTodayOrders = await prisma.order.count({
            where: {
                userId: req.userId,
                dueDate: {
                    gte: today,
                    lt: tomorrow
                }
            }
        });

        res.json({
            success: true,
            data: {
                totalActiveOrders,
                overdueOrders,
                dueTodayOrders
            }
        });
    } catch (error) {
        console.error('Get order stats error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch order stats' });
    }
});

// Create order
router.post('/', async (req: AuthRequest, res) => {
    try {
        const {
            customerId,
            garmentType,
            quantity,
            measurements,
            totalAmount,
            amountPaid,
            dueDate,
            notes
        }: CreateOrderRequest = req.body;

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

        // Generate order ID
        const orderId = await generateOrderId(req.userId!);

        // Create order
        const order = await prisma.order.create({
            data: {
                orderId,
                customerId,
                userId: req.userId!,
                garmentType,
                quantity,
                measurements: JSON.stringify(measurements),
                totalAmount,
                amountPaid,
                dueDate: new Date(dueDate),
                notes,
                status: 'NEW'
            },
            include: {
                customer: true
            }
        });

        // Upsert measurements for the customer
        const measurementsString = JSON.stringify(measurements);

        // Check if measurements exist for this customer and garment type
        const existingMeasurement = await prisma.measurement.findFirst({
            where: {
                customerId,
                garmentType
            }
        });

        if (existingMeasurement) {
            await prisma.measurement.update({
                where: { id: existingMeasurement.id },
                data: { measurements: measurementsString }
            });
        } else {
            await prisma.measurement.create({
                data: {
                    customerId,
                    garmentType,
                    measurements: measurementsString
                }
            });
        }

        // Create notification
        const message = `Order ${orderId} created. Due on ${new Date(dueDate).toLocaleDateString()} for ${customer.name}.`;
        await createNotification(
            req.userId!,
            NotificationType.ORDER_CREATED,
            message,
            order.id
        );

        const remainingBalance = order.totalAmount - order.amountPaid;
        const paymentStatus = calculatePaymentStatus(order.totalAmount, order.amountPaid);

        res.json({
            success: true,
            data: {
                ...order,
                measurements: JSON.parse(order.measurements),
                remainingBalance,
                paymentStatus
            }
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ success: false, error: 'Failed to create order' });
    }
});

// Get order by ID
router.get('/:id', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;

        const order = await prisma.order.findFirst({
            where: {
                id,
                userId: req.userId
            },
            include: {
                customer: true
            }
        });

        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found' });
        }

        const remainingBalance = order.totalAmount - order.amountPaid;
        const paymentStatus = calculatePaymentStatus(order.totalAmount, order.amountPaid);

        res.json({
            success: true,
            data: {
                ...order,
                measurements: JSON.parse(order.measurements),
                remainingBalance,
                paymentStatus
            }
        });
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch order' });
    }
});

// Update order
router.put('/:id', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;
        const updateData: UpdateOrderRequest = req.body;

        // Verify order belongs to user
        const existingOrder = await prisma.order.findFirst({
            where: { id, userId: req.userId }
        });

        if (!existingOrder) {
            return res.status(404).json({ success: false, error: 'Order not found' });
        }

        const data: any = { ...updateData };

        if (updateData.measurements) {
            data.measurements = JSON.stringify(updateData.measurements);
        }

        if (updateData.dueDate) {
            data.dueDate = new Date(updateData.dueDate);
        }

        const order = await prisma.order.update({
            where: { id },
            data,
            include: { customer: true }
        });

        const remainingBalance = order.totalAmount - order.amountPaid;
        const paymentStatus = calculatePaymentStatus(order.totalAmount, order.amountPaid);

        res.json({
            success: true,
            data: {
                ...order,
                measurements: JSON.parse(order.measurements),
                remainingBalance,
                paymentStatus
            }
        });
    } catch (error) {
        console.error('Update order error:', error);
        res.status(500).json({ success: false, error: 'Failed to update order' });
    }
});

// Update order status
router.patch('/:id/status', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;
        const { status }: UpdateOrderStatusRequest = req.body;

        const order = await prisma.order.findFirst({
            where: { id, userId: req.userId },
            include: { customer: true }
        });

        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found' });
        }

        const updatedOrder = await prisma.order.update({
            where: { id },
            data: { status },
            include: { customer: true }
        });

        // Create notification if status is COMPLETED
        if (status === 'COMPLETED') {
            const message = `Order ${order.orderId} is ready for pickup.`;
            await createNotification(
                req.userId!,
                NotificationType.ORDER_COMPLETED,
                message,
                order.id
            );
        }

        const remainingBalance = updatedOrder.totalAmount - updatedOrder.amountPaid;
        const paymentStatus = calculatePaymentStatus(updatedOrder.totalAmount, updatedOrder.amountPaid);

        res.json({
            success: true,
            data: {
                ...updatedOrder,
                measurements: JSON.parse(updatedOrder.measurements),
                remainingBalance,
                paymentStatus
            }
        });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ success: false, error: 'Failed to update order status' });
    }
});

// Update order payment
router.patch('/:id/payment', async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;
        const { totalAmount, amountPaid }: UpdateOrderPaymentRequest = req.body;

        const order = await prisma.order.findFirst({
            where: { id, userId: req.userId }
        });

        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found' });
        }

        const data: any = { amountPaid };
        if (totalAmount !== undefined) {
            data.totalAmount = totalAmount;
        }

        const updatedOrder = await prisma.order.update({
            where: { id },
            data,
            include: { customer: true }
        });

        const remainingBalance = updatedOrder.totalAmount - updatedOrder.amountPaid;
        const paymentStatus = calculatePaymentStatus(updatedOrder.totalAmount, updatedOrder.amountPaid);

        res.json({
            success: true,
            data: {
                ...updatedOrder,
                measurements: JSON.parse(updatedOrder.measurements),
                remainingBalance,
                paymentStatus
            }
        });
    } catch (error) {
        console.error('Update order payment error:', error);
        res.status(500).json({ success: false, error: 'Failed to update order payment' });
    }
});

export default router;
