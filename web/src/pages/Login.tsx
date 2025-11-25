import { useState } from 'react';
import { authAPI } from '../services/api';

function Login() {
    const [isRegister, setIsRegister] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        shopName: '',
        shopPhone: '',
        shopAddress: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isRegister) {
                const response = await authAPI.register(formData);
                const { token } = response.data.data;
                localStorage.setItem('token', token);
            } else {
                const response = await authAPI.login(formData.email, formData.password);
                const { token } = response.data.data;
                localStorage.setItem('token', token);
            }
            // Reload page to trigger AuthContext to load user
            window.location.href = '/';
        } catch (err: any) {
            setError(err.response?.data?.error || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-secondary p-4">
            <div className="bg-white p-10 rounded-xl shadow-lg w-full max-w-md">
                <h1 className="text-center mb-2 text-primary text-3xl font-bold">
                    TailorFlow
                </h1>
                <p className="text-center text-gray-600 mb-8">
                    {isRegister ? 'Create your account' : 'Welcome back'}
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {isRegister && (
                        <>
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
                        </>
                    )}

                    <div>
                        <label className="block mb-1.5 font-medium text-gray-700 text-sm">Email</label>
                        <input
                            type="email"
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-1.5 font-medium text-gray-700 text-sm">Password</label>
                        <input
                            type="password"
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>

                    {error && (
                        <div className="bg-red-100 text-red-800 px-4 py-3 rounded-md">{error}</div>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-primary text-white px-5 py-2.5 rounded-md font-medium hover:bg-primary-dark transition-colors"
                        disabled={loading}
                    >
                        {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Login'}
                    </button>
                </form>

                <p className="text-center mt-6 text-sm text-gray-600">
                    {isRegister ? 'Already have an account?' : 'Need an account?'}{' '}
                    <button
                        onClick={() => setIsRegister(!isRegister)}
                        className="text-primary hover:underline font-medium"
                    >
                        {isRegister ? 'Login' : 'Register'}
                    </button>
                </p>
            </div>
        </div>
    );
}

export default Login;
