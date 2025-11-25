import prisma from '../lib/prisma';

export async function generateOrderId(userId: string): Promise<string> {
    // Get the count of orders for this user
    const count = await prisma.order.count({
        where: { userId }
    });

    // Generate ID like T-0001, T-0002, etc.
    const nextNumber = count + 1;
    const paddedNumber = nextNumber.toString().padStart(4, '0');
    return `T-${paddedNumber}`;
}
