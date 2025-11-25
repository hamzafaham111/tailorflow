import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { customersAPI } from '../services/api';
import MeasurementCard from '../components/MeasurementCard';
import { Measurement, getStatusLabel } from '@tailorflow/shared-types';

function CustomerDetail() {
    const { id } = useParams<{ id: string }>();
    const [customer, setCustomer] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({ name: '', phone: '', city: '', address: '', notes: '' });

    useEffect(() => {
        loadCustomer();
    }, [id]);

    async function loadCustomer() {
        try {
            const response = await customersAPI.getById(id!);
            setCustomer(response.data.data);
            setFormData({
                name: response.data.data.name,
                phone: response.data.data.phone,
                city: response.data.data.city,
                address: response.data.data.address || '',
                notes: response.data.data.notes || ''
            });
        } catch (error) {
            console.error('Error loading customer:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleUpdate(e: React.FormEvent) {
        e.preventDefault();
        try {
            await customersAPI.update(id!, formData);
            setEditMode(false);
            loadCustomer();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to update customer');
        }
    }

    if (loading) return <div className="text-center py-10 text-gray-500">Loading...</div>;
    if (!customer) return <div className="bg-red-100 text-red-800 px-4 py-3 rounded-md">Customer not found</div>;

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-gray-900">{customer.name}</h1>

            <div className="bg-white rounded-lg p-5 shadow mb-5">
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                    <h2 className="text-2xl font-semibold text-gray-800">Customer Information</h2>
                    <button onClick={() => setEditMode(!editMode)} className="bg-gray-200 text-gray-700 px-3 py-1.5 text-xs rounded-md font-medium hover:bg-gray-300 transition-colors">
                        {editMode ? 'Cancel' : 'Edit'}
                    </button>
                </div>

                {editMode ? (
                    <form onSubmit={handleUpdate} className="space-y-4">
                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Name</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Phone</label>
                            <input
                                type="tel"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">City</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={formData.city}
                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Address</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Notes</label>
                            <textarea
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary min-h-20 resize-y"
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            />
                        </div>
                        <button type="submit" className="bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors">
                            Save Changes
                        </button>
                    </form>
                ) : (
                    <div className="space-y-2">
                        <p><strong>Phone:</strong> {customer.phone}</p>
                        <p><strong>City:</strong> {customer.city}</p>
                        {customer.address && <p><strong>Address:</strong> {customer.address}</p>}
                        {customer.notes && <p><strong>Notes:</strong> {customer.notes}</p>}
                    </div>
                )}
            </div>

            <div className="bg-white rounded-lg p-5 shadow mb-5">
                <h2 className="text-2xl font-semibold mb-3 text-gray-800">Saved Measurements</h2>
                {customer.measurements?.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">No measurements saved yet</div>
                ) : (
                    <div className="space-y-4">
                        {customer.measurements?.map((m: Measurement) => (
                            <MeasurementCard key={m.id} measurement={m} onUpdate={loadCustomer} />
                        ))}
                    </div>
                )}
            </div>

            <div className="bg-white rounded-lg p-5 shadow mb-5">
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                    <h2 className="text-2xl font-semibold text-gray-800">Order History</h2>
                    <Link to="/orders/new" state={{ customerId: customer.id }} className="bg-primary text-white px-3 py-1.5 text-xs rounded-md font-medium hover:bg-primary-dark transition-colors">
                        New Order
                    </Link>
                </div>
                {customer.orders?.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">No orders yet</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Order ID</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Garment</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Status</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Amount</th>
                                    <th className="bg-gray-50 p-3 text-left font-semibold text-gray-700 text-sm border-b border-gray-200">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customer.orders?.map((order: any) => (
                                    <tr key={order.id} className="hover:bg-gray-50">
                                        <td className="p-3 border-b border-gray-100">{order.orderId}</td>
                                        <td className="p-3 border-b border-gray-100">{order.garmentType.replace(/_/g, ' ')}</td>
                                        <td className="p-3 border-b border-gray-100">
                                            <span className={`px-2.5 py-1 rounded-xl text-xs font-medium inline-block ${order.status === 'NEW' ? 'bg-blue-100 text-blue-800' :
                                                order.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-800' :
                                                    order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                        'bg-indigo-100 text-indigo-800'
                                                }`}>
                                                {getStatusLabel(order.status)}
                                            </span>
                                        </td>
                                        <td className="p-3 border-b border-gray-100">Rs {order.totalAmount}</td>
                                        <td className="p-3 border-b border-gray-100">
                                            <Link to={`/orders/${order.id}`} className="bg-primary text-white px-3 py-1.5 text-xs rounded-md font-medium hover:bg-primary-dark transition-colors inline-block">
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
        </div>
    );
}

export default CustomerDetail;
