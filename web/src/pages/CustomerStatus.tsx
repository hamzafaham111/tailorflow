import { useState } from 'react';
import { publicAPI } from '../services/api';
import { OrderStatusResponse, getStatusLabel } from '@tailorflow/shared-types';
import { format } from 'date-fns';

function CustomerStatus() {
    const [phone, setPhone] = useState('');
    const [orderId, setOrderId] = useState('');
    const [order, setOrder] = useState<OrderStatusResponse | null>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setOrder(null);
        setLoading(true);

        try {
            const response = await publicAPI.getOrderStatus(phone, orderId);
            setOrder(response.data.data);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to fetch order status');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary to-secondary p-4">
            <div className="max-w-2xl mx-auto pt-12">
                <div className="bg-white rounded-lg p-8 shadow-lg">
                    <h1 className="text-center text-primary text-3xl font-bold mb-2">
                        Check Order Status
                    </h1>
                    <p className="text-center text-gray-600 mb-8">
                        Enter your phone number and order ID to track your order
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Phone Number</label>
                            <input
                                type="tel"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                placeholder="Enter your phone number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Order ID</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                placeholder="e.g., T-0001"
                                value={orderId}
                                onChange={(e) => setOrderId(e.target.value)}
                                required
                            />
                        </div>

                        {error && <div className="bg-red-100 text-red-800 px-4 py-3 rounded-md">{error}</div>}

                        <button
                            type="submit"
                            className="w-full bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors"
                            disabled={loading}
                        >
                            {loading ? 'Checking...' : 'Check Status'}
                        </button>
                    </form>
                </div>

                {order && (
                    <div className="bg-white rounded-lg p-8 shadow-lg mt-6">
                        <h2 className="text-2xl font-semibold mb-6 text-gray-800">Order Details</h2>

                        <div className="bg-gray-50 p-4 rounded-lg mb-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <div className="text-xs text-gray-600 mb-1">Order ID</div>
                                    <div className="font-semibold text-primary">{order.orderId}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-600 mb-1">Customer</div>
                                    <div className="font-semibold">{order.customerName}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-600 mb-1">Garment</div>
                                    <div className="font-semibold">{order.garmentType.replace(/_/g, ' ')}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-600 mb-1">Quantity</div>
                                    <div className="font-semibold">{order.quantity}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-600 mb-1">Due Date</div>
                                    <div className="font-semibold">{format(new Date(order.dueDate), 'MMM dd, yyyy')}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-600 mb-1">Status</div>
                                    <span className={`px-2.5 py-1 rounded-xl text-xs font-medium inline-block ${order.status === 'NEW' ? 'bg-blue-100 text-blue-800' :
                                        order.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-800' :
                                            order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                'bg-indigo-100 text-indigo-800'
                                        }`}>
                                        {getStatusLabel(order.status)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <h3 className="text-xl font-semibold mb-4 text-gray-800">Payment Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div>
                                <div className="text-xs text-gray-600 mb-1">Total Amount</div>
                                <div className="text-xl font-bold text-gray-900">Rs {order.totalAmount}</div>
                            </div>
                            <div>
                                <div className="text-xs text-gray-600 mb-1">Amount Paid</div>
                                <div className="text-xl font-bold text-green-600">Rs {order.amountPaid}</div>
                            </div>
                            <div>
                                <div className="text-xs text-gray-600 mb-1">Remaining</div>
                                <div className="text-xl font-bold text-amber-600">Rs {order.remainingBalance}</div>
                            </div>
                        </div>

                        <div>
                            <span className={`px-2.5 py-1 rounded-xl text-xs font-medium inline-block ${order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' :
                                order.paymentStatus === 'UNPAID' ? 'bg-red-100 text-red-800' :
                                    'bg-amber-100 text-amber-800'
                                }`}>
                                {order.paymentStatus.replace(/_/g, ' ')}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CustomerStatus;
