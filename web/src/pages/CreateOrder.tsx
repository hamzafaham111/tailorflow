import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { customersAPI, measurementsAPI, ordersAPI } from '../services/api';
import { Customer, GarmentType, MeasurementFields } from '@tailorflow/shared-types';

const MEASUREMENT_TEMPLATES = {
    SHALWAR_KAMEEZ: ['chest', 'waist', 'hip', 'length', 'sleeve', 'shoulder'],
    SHIRT: ['chest', 'waist', 'length', 'sleeve', 'shoulder', 'collar'],
    TROUSERS: ['waist', 'hip', 'length', 'thigh', 'bottom']
};

function CreateOrder() {
    const navigate = useNavigate();
    const location = useLocation();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState('');
    const [garmentType, setGarmentType] = useState<GarmentType>(GarmentType.SHALWAR_KAMEEZ);
    const [useSavedMeasurements, setUseSavedMeasurements] = useState(true);
    const [savedMeasurements, setSavedMeasurements] = useState<any>(null);
    const [measurements, setMeasurements] = useState<MeasurementFields>({});
    const [quantity, setQuantity] = useState(1);
    const [dueDate, setDueDate] = useState('');
    const [totalAmount, setTotalAmount] = useState(0);
    const [amountPaid, setAmountPaid] = useState(0);
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadCustomers();
        if (location.state?.customerId) {
            setSelectedCustomer(location.state.customerId);
        }
    }, []);

    useEffect(() => {
        if (selectedCustomer) {
            loadCustomerMeasurements();
        }
    }, [selectedCustomer, garmentType]);

    useEffect(() => {
        const template = MEASUREMENT_TEMPLATES[garmentType];
        const emptyMeasurements: MeasurementFields = {};
        template.forEach(field => {
            emptyMeasurements[field] = 0;
        });
        setMeasurements(emptyMeasurements);
    }, [garmentType]);

    async function loadCustomers() {
        try {
            const response = await customersAPI.getAll();
            setCustomers(response.data.data);
        } catch (error) {
            console.error('Error loading customers:', error);
        }
    }

    async function loadCustomerMeasurements() {
        try {
            const response = await measurementsAPI.getByCustomer(selectedCustomer);
            const measurement = response.data.data.find((m: any) => m.garmentType === garmentType);
            if (measurement) {
                setSavedMeasurements(measurement.measurements);
                if (useSavedMeasurements) {
                    setMeasurements(measurement.measurements);
                }
            } else {
                setSavedMeasurements(null);
            }
        } catch (error) {
            console.error('Error loading measurements:', error);
            setSavedMeasurements(null);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!selectedCustomer) {
            alert('Please select a customer');
            return;
        }

        setLoading(true);
        try {
            await ordersAPI.create({
                customerId: selectedCustomer,
                garmentType,
                quantity,
                measurements,
                totalAmount,
                amountPaid,
                dueDate,
                notes
            });

            navigate('/orders');
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to create order');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-gray-900">Create New Order</h1>

            <form onSubmit={handleSubmit}>
                <div className="bg-white rounded-lg p-5 shadow mb-5">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-800">Customer & Garment</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Customer *</label>
                            <select
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={selectedCustomer}
                                onChange={(e) => setSelectedCustomer(e.target.value)}
                                required
                            >
                                <option value="">Select customer...</option>
                                {customers.map(customer => (
                                    <option key={customer.id} value={customer.id}>
                                        {customer.name} - {customer.phone}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Garment Type *</label>
                            <select
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={garmentType}
                                onChange={(e) => setGarmentType(e.target.value as GarmentType)}
                                required
                            >
                                <option value={GarmentType.SHALWAR_KAMEEZ}>Shalwar Kameez</option>
                                <option value={GarmentType.SHIRT}>Shirt</option>
                                <option value={GarmentType.TROUSERS}>Trousers</option>
                            </select>
                        </div>

                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Quantity *</label>
                            <input
                                type="number"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                min="1"
                                value={quantity}
                                onChange={(e) => setQuantity(parseInt(e.target.value))}
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg p-5 shadow mb-5">
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                        <h2 className="text-2xl font-semibold text-gray-800">Measurements</h2>
                        {savedMeasurements && (
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="w-4 h-4"
                                    checked={useSavedMeasurements}
                                    onChange={(e) => {
                                        setUseSavedMeasurements(e.target.checked);
                                        if (e.target.checked && savedMeasurements) {
                                            setMeasurements(savedMeasurements);
                                        }
                                    }}
                                />
                                <span className="text-sm font-medium">Use saved measurements</span>
                            </label>
                        )}
                    </div>

                    {!savedMeasurements && (
                        <div className="p-4 mb-4 bg-gray-50 rounded-md text-sm text-gray-600">
                            No saved measurements for this garment type. Enter new measurements below.
                        </div>
                    )}

                    <div className="grid grid-cols-3 gap-4">
                        {MEASUREMENT_TEMPLATES[garmentType].map(field => (
                            <div key={field}>
                                <label className="block mb-1.5 font-medium text-gray-700 text-sm capitalize">{field}</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                    value={measurements[field] || 0}
                                    onChange={(e) => setMeasurements({ ...measurements, [field]: parseFloat(e.target.value) || 0 })}
                                    required
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-lg p-5 shadow mb-5">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-800">Order Details</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Due Date *</label>
                            <input
                                type="date"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Total Amount *</label>
                            <input
                                type="number"
                                step="0.01"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={totalAmount}
                                onChange={(e) => setTotalAmount(parseFloat(e.target.value) || 0)}
                                required
                            />
                        </div>

                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Amount Paid</label>
                            <input
                                type="number"
                                step="0.01"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={amountPaid}
                                onChange={(e) => setAmountPaid(parseFloat(e.target.value) || 0)}
                            />
                        </div>

                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Notes</label>
                            <textarea
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary min-h-20 resize-y"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Optional notes about this order..."
                            />
                        </div>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button type="submit" className="bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors" disabled={loading}>
                        {loading ? 'Creating...' : 'Create Order'}
                    </button>
                    <button type="button" onClick={() => navigate('/orders')} className="bg-gray-200 text-gray-700 px-5 py-2.5 rounded-md font-medium hover:bg-gray-300 transition-colors">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}

export default CreateOrder;
