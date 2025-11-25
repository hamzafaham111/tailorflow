import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customersAPI } from '../services/api';
import { Customer } from '@tailorflow/shared-types';
import DataTable, { Column } from '../components/DataTable';

function Customers() {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        city: '',
        address: ''
    });

    useEffect(() => {
        loadCustomers();
    }, [search]);

    async function loadCustomers() {
        try {
            const params = search ? { search } : {};
            const response = await customersAPI.getAll(params);
            setCustomers(response.data.data);
        } catch (error) {
            console.error('Error loading customers:', error);
        } finally {
            setLoading(false);
        }
    }

    function openCreateModal() {
        setEditingCustomer(null);
        setFormData({ name: '', phone: '', city: '', address: '' });
        setShowModal(true);
    }

    function openEditModal(customer: Customer) {
        setEditingCustomer(customer);
        setFormData({
            name: customer.name,
            phone: customer.phone,
            city: customer.city,
            address: customer.address || ''
        });
        setShowModal(true);
    }

    async function handleSaveCustomer(e: React.FormEvent) {
        e.preventDefault();
        try {
            if (editingCustomer) {
                await customersAPI.update(editingCustomer.id, formData);
            } else {
                await customersAPI.create(formData);
            }
            setShowModal(false);
            loadCustomers();
        } catch (error: any) {
            alert(error.response?.data?.error || `Failed to ${editingCustomer ? 'update' : 'create'} customer`);
        }
    }

    async function handleDeleteCustomer(customer: Customer) {
        if (!window.confirm(`Are you sure you want to delete ${customer.name}? This action cannot be undone.`)) {
            return;
        }

        try {
            await customersAPI.delete(customer.id);
            loadCustomers();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to delete customer');
        }
    }

    const columns: Column<Customer>[] = [
        {
            header: 'Name',
            accessor: 'name',
            className: 'font-medium text-gray-900'
        },
        {
            header: 'Phone',
            accessor: 'phone'
        },
        {
            header: 'City',
            accessor: 'city'
        },
        {
            header: 'Address',
            accessor: 'address',
            render: (customer) => (
                <span className="truncate max-w-xs block" title={customer.address}>
                    {customer.address || '-'}
                </span>
            )
        },
        {
            header: 'Actions',
            render: (customer) => (
                <div className="flex items-center gap-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/customers/${customer.id}`);
                        }}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="View Details"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(customer);
                        }}
                        className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                        title="Edit"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /><path d="m15 5 4 4" /></svg>
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCustomer(customer);
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
                    </button>
                </div>
            )
        }
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
                <button
                    onClick={openCreateModal}
                    className="bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors inline-flex items-center gap-2"
                >
                    ➕ Add Customer
                </button>
            </div>

            <div className="bg-white rounded-lg p-5 shadow mb-5">
                <input
                    type="text"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                    placeholder="Search by name, phone, or city..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <DataTable
                data={customers}
                columns={columns}
                loading={loading}
                emptyMessage={search ? "No customers found matching your search." : "No customers found. Add your first customer to get started!"}
                onRowClick={(customer) => navigate(`/customers/${customer.id}`)}
            />

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                            {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
                        </h2>
                        <form onSubmit={handleSaveCustomer} className="space-y-4">
                            <div>
                                <label className="block mb-1.5 font-medium text-gray-700 text-sm">Name *</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block mb-1.5 font-medium text-gray-700 text-sm">Phone *</label>
                                <input
                                    type="tel"
                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block mb-1.5 font-medium text-gray-700 text-sm">City *</label>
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
                                <textarea
                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary min-h-20 resize-y"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    className="flex-1 bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors"
                                >
                                    {editingCustomer ? 'Save Changes' : 'Create'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 bg-gray-200 text-gray-700 px-5 py-2.5 rounded-md font-medium hover:bg-gray-300 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Customers;
