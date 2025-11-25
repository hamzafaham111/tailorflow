import express from 'express';
import prisma from '../lib/prisma';
import { OrderStatusRequest, PaymentStatus } from '@tailorflow/shared-types';

const router: express.Router = express.Router();

// Public route - no authentication required
router.post('/order-status', async (req, res) => {
    try {
        const { phone, orderId }: OrderStatusRequest = req.body;

        if (!phone || !orderId) {
            return res.status(400).json({ success: false, error: 'Phone and order ID are required' });
        }

        const order = await prisma.order.findFirst({
            where: {
                orderId: orderId,
                customer: {
                    phone: {
                        contains: phone
                    }
                }
            },
            include: {
                customer: true
            }
        });

        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found. Please check your phone number and order ID.' });
        }

        const remainingBalance = order.totalAmount - order.amountPaid;
        let paymentStatus: PaymentStatus;

        if (order.amountPaid === 0) {
            paymentStatus = PaymentStatus.UNPAID;
        } else if (order.amountPaid >= order.totalAmount) {
            paymentStatus = PaymentStatus.PAID;
        } else {
            paymentStatus = PaymentStatus.PARTIALLY_PAID;
        }

        res.json({
            success: true,
            data: {
                orderId: order.orderId,
                customerName: (order as any).customer.name,
                garmentType: order.garmentType,
                quantity: order.quantity,
                status: order.status,
                dueDate: order.dueDate,
                totalAmount: order.totalAmount,
                amountPaid: order.amountPaid,
                remainingBalance,
                paymentStatus
            }
        });
    } catch (error) {
        console.error('Order status lookup error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch order status' });
    }
});

export default router;
