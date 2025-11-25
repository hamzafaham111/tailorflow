import React, { useState } from 'react';
import { Measurement } from '@tailorflow/shared-types';
import { measurementsAPI } from '../services/api';

interface MeasurementCardProps {
    measurement: Measurement;
    onUpdate: () => void; // callback to refresh parent data
}

const MeasurementCard: React.FC<MeasurementCardProps> = ({ measurement, onUpdate }) => {
    const [showModal, setShowModal] = useState(false);
    const parsed = typeof measurement.measurements === 'string' ? JSON.parse(measurement.measurements) : measurement.measurements;
    const [formData, setFormData] = useState<{ [key: string]: any }>(parsed);

    const openEdit = () => {
        setFormData(parsed);
        setShowModal(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        // Simple numeric validation: ensure all values are numbers
        const invalid = Object.entries(formData).some(([_, val]) => isNaN(Number(val)));
        if (invalid) {
            alert('All measurement values must be numeric');
            return;
        }
        try {
            await measurementsAPI.save({
                customerId: measurement.customerId,
                garmentType: measurement.garmentType,
                measurements: formData,
            });
            setShowModal(false);
            onUpdate();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to update measurement');
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this measurement?')) return;
        try {
            await measurementsAPI.save({
                customerId: measurement.customerId,
                garmentType: measurement.garmentType,
                measurements: {},
            });
            onUpdate();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to delete measurement');
        }
    };

    return (
        <div className="p-4 bg-gray-50 rounded-md shadow-sm">
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-gray-900">
                    {measurement.garmentType.replace(/_/g, ' ')}
                </h3>
                <div>
                    <button
                        onClick={openEdit}
                        className="p-1.5 text-primary hover:bg-primary/10 rounded-md transition-colors"
                        title="Edit Measurement"
                    >
                        {/* pencil icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /><path d="m15 5 4 4" /></svg>
                    </button>
                    <button
                        onClick={handleDelete}
                        className="p-1.5 text-red-600 hover:bg-red-100 rounded-md transition-colors"
                        title="Delete Measurement"
                    >
                        {/* trash icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M8 6v14a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M5 6l1-3h12l1 3" /></svg>
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
                {Object.entries(parsed).map(([key, value]) => (
                    <div key={key} className="text-sm">
                        <span className="font-medium text-gray-700">{key}:</span> {String(value)}
                    </div>
                ))}
            </div>

            {/* Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h2 className="text-2xl font-semibold mb-4 text-gray-800">Edit {measurement.garmentType.replace(/_/g, ' ')}</h2>
                        <form onSubmit={handleSave} className="space-y-4">
                            {Object.entries(formData).map(([key, val]) => (
                                <div key={key}>
                                    <label className="block mb-1.5 font-medium text-gray-700 text-sm">{key}</label>
                                    <input
                                        type="number"
                                        className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                        value={String(val)}
                                        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                                    />
                                </div>
                            ))}
                            <div className="flex gap-2">
                                <button type="submit" className="flex-1 bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors">
                                    Save
                                </button>
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-200 text-gray-700 px-5 py-2.5 rounded-md font-medium hover:bg-gray-300 transition-colors">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MeasurementCard;
