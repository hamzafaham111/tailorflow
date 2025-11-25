import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import { Order, getStatusLabel } from '@tailorflow/shared-types';
import { format } from 'date-fns';

interface Stats {
    active: number;
    overdue: number;
    dueToday: number;
}

function Dashboard() {
    const [stats, setStats] = useState<Stats>({ active: 0, overdue: 0, dueToday: 0 });
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboard();
    }, []);

    async function loadDashboard() {
        try {
            const [statsRes, ordersRes] = await Promise.all([
                ordersAPI.getStats(),
                ordersAPI.getAll({ limit: 5 })
            ]);

            setStats(statsRes.data.data);
            setRecentOrders(ordersRes.data.data);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return <div className="text-center py-10 text-gray-500">Loading...</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-gray-900">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                <div className="bg-white p-5 rounded-lg shadow">
                    <div className="text-sm text-gray-600 mb-1">Active Orders</div>
                    <div className="text-4xl font-bold text-primary">{stats.active}</div>
                </div>
                <div className="bg-white p-5 rounded-lg shadow">
                    <div className="text-sm text-gray-600 mb-1">Due Today</div>
                    <div className="text-4xl font-bold text-amber-600">{stats.dueToday}</div>
                </div>
                <div className="bg-white p-5 rounded-lg shadow">
                    <div className="text-sm text-gray-600 mb-1">Overdue</div>
                    <div className="text-4xl font-bold text-red-600">{stats.overdue}</div>
                </div>
            </div>

            <div className="bg-white rounded-lg p-5 shadow mb-5">
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                    <h2 className="text-2xl font-semibold text-gray-800">Recent Orders</h2>
                    <Link to="/orders" className="text-primary hover:underline text-sm">View all →</Link>
                </div>

                {recentOrders.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        No orders yet. <Link to="/orders/new" className="text-primary hover:underline">Create your first order</Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Order ID</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Customer</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Garment</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Due Date</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Status</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-50">
                                        <td className="p-3 border-b border-gray-100">
                                            <Link to={`/orders/${order.id}`} className="text-primary hover:underline font-medium">
                                                {order.orderId}
                                            </Link>
                                        </td>
                                        <td className="p-3 border-b border-gray-100">{order.customer?.name}</td>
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
                )}
            </div>

            <div className="flex gap-4">
                <Link
                    to="/orders/new"
                    className="bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors inline-flex items-center gap-2"
                >
                    ➕ Create New Order
                </Link>
                <Link
                    to="/customers"
                    className="bg-gray-200 text-gray-700 px-5 py-2.5 rounded-md font-medium hover:bg-gray-300 transition-colors inline-flex items-center gap-2"
                >
                    👥 Manage Customers
                </Link>
            </div>
        </div>
    );
}

export default Dashboard;
