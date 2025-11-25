import { useState, useEffect } from 'react';
import { settingsAPI } from '../services/api';


function Settings() {
    const [formData, setFormData] = useState({
        shopName: '',
        shopPhone: '',
        shopAddress: '',
        includeMeasurementsOnSlip: true
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadSettings();
    }, []);

    async function loadSettings() {
        try {
            const response = await settingsAPI.get();
            setFormData({
                shopName: response.data.data.shopName,
                shopPhone: response.data.data.shopPhone,
                shopAddress: response.data.data.shopAddress,
                includeMeasurementsOnSlip: response.data.data.includeMeasurementsOnSlip
            });
        } catch (error) {
            console.error('Error loading settings:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        try {
            await settingsAPI.update(formData);
            alert('Settings updated successfully');
            loadSettings();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to update settings');
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <div className="text-center py-10 text-gray-500">Loading...</div>;

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-gray-900">Settings</h1>

            <form onSubmit={handleSubmit}>
                <div className="bg-white rounded-lg p-5 shadow mb-5">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-800">Shop Information</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Shop Name</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={formData.shopName}
                                onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Shop Phone</label>
                            <input
                                type="tel"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={formData.shopPhone}
                                onChange={(e) => setFormData({ ...formData, shopPhone: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label className="block mb-1.5 font-medium text-gray-700 text-sm">Shop Address</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                                value={formData.shopAddress}
                                onChange={(e) => setFormData({ ...formData, shopAddress: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg p-5 shadow mb-5">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-800">Order Slip Preferences</h2>

                    <div>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                className="w-4 h-4"
                                checked={formData.includeMeasurementsOnSlip}
                                onChange={(e) => setFormData({ ...formData, includeMeasurementsOnSlip: e.target.checked })}
                            />
                            <span className="font-medium text-gray-700 text-sm">
                                Include measurements on order slip
                            </span>
                        </label>
                        <p className="text-xs text-gray-600 mt-1 ml-6">
                            When enabled, customer measurements will be printed on the order slip.
                        </p>
                    </div>
                </div>

                <button
                    type="submit"
                    className="bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors"
                    disabled={saving}
                >
                    {saving ? 'Saving...' : 'Save Settings'}
                </button>
            </form>
        </div>
    );
}

export default Settings;
