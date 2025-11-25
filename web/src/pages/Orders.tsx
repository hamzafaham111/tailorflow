import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import { Order, getStatusLabel } from '@tailorflow/shared-types';
import { format } from 'date-fns';

function Orders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [dueDateFilter, setDueDateFilter] = useState('');
    const [search, setSearch] = useState('');

    useEffect(() => {
        loadOrders();
    }, [statusFilter, dueDateFilter, search]);

    async function loadOrders() {
        try {
            const params: any = {};
            if (statusFilter) params.status = statusFilter;
            if (dueDateFilter) params.dueDate = dueDateFilter;
            if (search) params.search = search;

            const response = await ordersAPI.getAll(params);
            setOrders(response.data.data);
        } catch (error) {
            console.error('Error loading orders:', error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
                <Link
                    to="/orders/new"
                    className="bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors inline-flex items-center gap-2"
                >
                    ➕ New Order
                </Link>
            </div>

            <div className="bg-white rounded-lg p-5 shadow mb-5">
                <div className="flex gap-3 flex-wrap">
                    <input
                        type="text"
                        className="flex-1 min-w-[200px] px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                        placeholder="Search by customer or order ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        className="px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="">All Statuses</option>
                        <option value="NEW">New</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="DELIVERED">Delivered</option>
                    </select>

                    <select
                        className="px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                        value={dueDateFilter}
                        onChange={(e) => setDueDateFilter(e.target.value)}
                    >
                        <option value="">All Due Dates</option>
                        <option value="today">Due Today</option>
                        <option value="upcoming">Upcoming (7 days)</option>
                        <option value="overdue">Overdue</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-10 text-gray-500">Loading...</div>
            ) : orders.length === 0 ? (
                <div className="bg-white rounded-lg p-5 shadow text-center py-12 text-gray-500">No orders found</div>
            ) : (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Order ID</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Customer</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Phone</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Garment</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Due Date</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Status</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Payment</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-50">
                                        <td className="p-3 border-b border-gray-100">
                                            <Link to={`/orders/${order.id}`} className="text-primary hover:underline font-medium">
                                                {order.orderId}
                                            </Link>
                                        </td>
                                        <td className="p-3 border-b border-gray-100">{order.customer?.name}</td>
                                        <td className="p-3 border-b border-gray-100">{order.customer?.phone}</td>
                                        <td className="p-3 border-b border-gray-100">{order.garmentType.replace(/_/g, ' ')}</td>
                                        <td className="p-3 border-b border-gray-100">{format(new Date(order.dueDate), 'MMM dd, yyyy')}</td>
                                        <td className="p-3 border-b border-gray-100">
                                            <span className={`px-2.5 py-1 rounded-xl text-xs font-medium inline-block ${order.status === 'NEW' ? 'bg-blue-100 text-blue-800' :
                                                order.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-800' :
                                                    order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                        'bg-indigo-100 text-indigo-800'
                                                }`}>
                                                {getStatusLabel(order.status)}
                                            </span>
                                        </td>
                                        <td className="p-3 border-b border-gray-100">
                                            <span className={`px-2.5 py-1 rounded-xl text-xs font-medium inline-block ${order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' :
                                                order.paymentStatus === 'UNPAID' ? 'bg-red-100 text-red-800' :
                                                    'bg-amber-100 text-amber-800'
                                                }`}>
                                                {order.paymentStatus.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="p-3 border-b border-gray-100">
                                            <Link
                                                to={`/orders/${order.id}`}
                                                className="bg-primary text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-primary-dark transition-colors inline-block"
                                            >
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Orders;
