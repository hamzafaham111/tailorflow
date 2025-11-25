import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ordersAPI, settingsAPI } from '../services/api';
import { Order, OrderStatus, Settings, getStatusLabel } from '@tailorflow/shared-types';
import { format } from 'date-fns';
import OrderSlip from '../components/OrderSlip.tsx';

function OrderDetail() {
    const { id } = useParams<{ id: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [settings, setSettings] = useState<Settings | null>(null);
    const [loading, setLoading] = useState(true);
    const [showSlip, setShowSlip] = useState(false);

    useEffect(() => {
        loadOrder();
        loadSettings();
    }, [id]);

    async function loadOrder() {
        try {
            const response = await ordersAPI.getById(id!);
            setOrder(response.data.data);
        } catch (error) {
            console.error('Error loading order:', error);
        } finally {
            setLoading(false);
        }
    }

    async function loadSettings() {
        try {
            const response = await settingsAPI.get();
            setSettings(response.data.data);
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    async function updateStatus(newStatus: OrderStatus) {
        try {
            await ordersAPI.updateStatus(id!, newStatus);
            loadOrder();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to update status');
        }
    }

    async function updatePayment() {
        const amountPaid = prompt('Enter amount paid:');
        if (amountPaid === null) return;

        try {
            await ordersAPI.updatePayment(id!, { amountPaid: parseFloat(amountPaid) });
            loadOrder();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to update payment');
        }
    }

    function printSlip() {
        setShowSlip(true);
        setTimeout(() => {
            window.print();
            setShowSlip(false);
        }, 100);
    }

    if (loading) return <div className="text-center py-10 text-gray-500">Loading...</div>;
    if (!order) return <div className="bg-red-100 text-red-800 px-4 py-3 rounded-md">Order not found</div>;

    return (
        <>
            <div className="no-print">
                <h1 className="text-3xl font-bold mb-6 text-gray-900">Order {order.orderId}</h1>

                <div className="bg-white rounded-lg p-5 shadow mb-5">
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                        <h2 className="text-2xl font-semibold text-gray-800">Order Information</h2>
                        <button onClick={printSlip} className="bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors">
                            🖨️ Print Slip
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <p><strong>Customer:</strong> {order.customer?.name}</p>
                            <p><strong>Phone:</strong> {order.customer?.phone}</p>
                            <p><strong>Garment Type:</strong> {order.garmentType.replace(/_/g, ' ')}</p>
                            <p><strong>Quantity:</strong> {order.quantity}</p>
                        </div>
                        <div className="space-y-2">
                            <p><strong>Order Date:</strong> {format(new Date(order.orderDate), 'MMM dd, yyyy')}</p>
                            <p><strong>Due Date:</strong> {format(new Date(order.dueDate), 'MMM dd, yyyy')}</p>
                            <p>
                                <strong>Status:</strong>
                                <span className={`ml-2 px-2.5 py-1 rounded-xl text-xs font-medium inline-block ${order.status === 'NEW' ? 'bg-blue-100 text-blue-800' :
                                        order.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-800' :
                                            order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                'bg-indigo-100 text-indigo-800'
                                    }`}>
                                    {getStatusLabel(order.status)}
                                </span>
                            </p>
                        </div>
                    </div>

                    {order.notes && (
                        <div className="mt-4 p-3 bg-gray-50 rounded-md">
                            <strong>Notes:</strong> {order.notes}
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-lg p-5 shadow mb-5">
                    <h2 className="text-2xl font-semibold mb-3 text-gray-800">Measurements</h2>
                    <pre className="bg-gray-50 p-3 rounded-md text-sm overflow-x-auto">
                        {JSON.stringify(order.measurements, null, 2)}
                    </pre>
                </div>

                <div className="bg-white rounded-lg p-5 shadow mb-5">
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                        <h2 className="text-2xl font-semibold text-gray-800">Payment</h2>
                        <button onClick={updatePayment} className="bg-primary text-white px-3 py-1.5 text-xs rounded-md font-medium hover:bg-primary-dark transition-colors">
                            Update Payment
                        </button>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                        <div>
                            <div className="text-sm text-gray-600 mb-1">Total Amount</div>
                            <div className="text-2xl font-bold text-primary">Rs {order.totalAmount}</div>
                        </div>
                        <div>
                            <div className="text-sm text-gray-600 mb-1">Amount Paid</div>
                            <div className="text-2xl font-bold text-green-600">Rs {order.amountPaid}</div>
                        </div>
                        <div>
                            <div className="text-sm text-gray-600 mb-1">Remaining</div>
                            <div className="text-2xl font-bold text-amber-600">Rs {order.remainingBalance}</div>
                        </div>
                        <div>
                            <div className="text-sm text-gray-600 mb-1">Status</div>
                            <span className={`mt-2 inline-block px-2.5 py-1 rounded-xl text-xs font-medium ${order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' :
                                    order.paymentStatus === 'UNPAID' ? 'bg-red-100 text-red-800' :
                                        'bg-amber-100 text-amber-800'
                                }`}>
                                {order.paymentStatus.replace(/_/g, ' ')}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg p-5 shadow mb-5">
                    <h2 className="text-2xl font-semibold mb-3 text-gray-800">Update Status</h2>
                    <div className="flex gap-3 flex-wrap">
                        <button onClick={() => updateStatus(OrderStatus.NEW)} className="bg-gray-200 text-gray-700 px-5 py-2.5 rounded-md font-medium hover:bg-gray-300 transition-colors">
                            New
                        </button>
                        <button onClick={() => updateStatus(OrderStatus.IN_PROGRESS)} className="bg-amber-500 text-white px-5 py-2.5 rounded-md font-medium hover:bg-amber-600 transition-colors">
                            In Progress
                        </button>
                        <button onClick={() => updateStatus(OrderStatus.DELIVERED)} className="bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors">
                            Delivered
                        </button>
                    </div>
                </div>
            </div>

            {
                showSlip && order && settings && (
                    <OrderSlip order={order} settings={settings} />
                )
            }
        </>
    );
}

export default OrderDetail;
