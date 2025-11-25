import { Order, Settings, getStatusLabel } from '@tailorflow/shared-types';
import { format } from 'date-fns';

interface OrderSlipProps {
    order: Order;
    settings: Settings;
}

function OrderSlip({ order, settings }: OrderSlipProps) {
    return (
        <div className="print-only p-10 max-w-4xl mx-auto bg-white font-mono">
            <div className="text-center mb-8 pb-5 border-b-2 border-black">
                <h1 className="text-2xl font-bold mb-1">{settings.shopName}</h1>
                <p className="text-sm">{settings.shopPhone}</p>
                <p className="text-sm">{settings.shopAddress}</p>
            </div>

            <div className="mb-8">
                <h2 className="text-lg font-bold border-b border-black pb-2 mb-4">ORDER SLIP</h2>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <p><strong>Order ID:</strong> {order.orderId}</p>
                        <p><strong>Customer:</strong> {order.customer?.name}</p>
                        <p><strong>Phone:</strong> {order.customer?.phone}</p>
                    </div>
                    <div className="space-y-1">
                        <p><strong>Order Date:</strong> {format(new Date(order.orderDate), 'dd/MM/yyyy')}</p>
                        <p><strong>Due Date:</strong> {format(new Date(order.dueDate), 'dd/MM/yyyy')}</p>
                        <p><strong>Status:</strong> {getStatusLabel(order.status)}</p>
                    </div>
                </div>
            </div>

            <div className="mb-8">
                <h3 className="font-bold border-b border-black pb-2 mb-3">Item Details</h3>
                <p><strong>Garment Type:</strong> {order.garmentType.replace(/_/g, ' ')}</p>
                <p><strong>Quantity:</strong> {order.quantity}</p>
            </div>

            {settings.includeMeasurementsOnSlip && order.measurements && (
                <div className="mb-8">
                    <h3 className="font-bold border-b border-black pb-2 mb-3">Measurements</h3>
                    <div className="grid grid-cols-3 gap-3">
                        {Object.entries(order.measurements).map(([key, value]) => (
                            <p key={key} className="text-sm">
                                <strong className="capitalize">{key}:</strong> {value}
                            </p>
                        ))}
                    </div>
                </div>
            )}

            <div className="mb-8">
                <h3 className="font-bold border-b border-black pb-2 mb-3">Payment Details</h3>
                <div className="space-y-1">
                    <p><strong>Total Amount:</strong> Rs {order.totalAmount}</p>
                    <p><strong>Amount Paid:</strong> Rs {order.amountPaid}</p>
                    <p><strong>Remaining Balance:</strong> Rs {order.remainingBalance}</p>
                    <p><strong>Payment Status:</strong> {order.paymentStatus.replace(/_/g, ' ')}</p>
                </div>
            </div>

            {order.notes && (
                <div className="mb-8">
                    <h3 className="font-bold border-b border-black pb-2 mb-3">Notes</h3>
                    <p className="text-sm">{order.notes}</p>
                </div>
            )}

            <div className="mt-16 pt-5 border-t border-dashed border-black text-center text-gray-600">
                <p className="text-xs mb-1">Thank you for your business!</p>
                <p className="text-xs">
                    Please collect your order by {format(new Date(order.dueDate), 'dd/MM/yyyy')}
                </p>
            </div>
        </div>
    );
}

export default OrderSlip;
